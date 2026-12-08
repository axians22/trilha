import { Body, Controller, Get, HttpCode, Module, Param, Put, Query } from '@nestjs/common';
import { z } from 'zod';
import { AccessPolicy } from '../auth/access-policy.js';
import { AuthModule } from '../auth/auth.module.js';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser, MentorOnly } from '../auth/decorators.js';
import { AppException, ZodValidationPipe } from '../common/errors.js';
import { AppConfig } from '../config/env.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { isDone, STAGE_NUMBERS, TrailService } from './trail.service.js';

const stageParam = new ZodValidationPipe(z.string().regex(/^(-1|[0-6])$/).transform(Number));
const idParam = new ZodValidationPipe(z.uuid());
const submissionSchema = z.strictObject({ text: z.string().trim().max(5000) });
const workSchema = z.strictObject({ checks: z.array(z.number().int().min(0).max(9)).max(10), quiz: z.array(z.number().int().min(-1).max(3)).max(4) });
const reviewSchema = z.strictObject({ scores: z.array(z.number().int().min(0).max(4)).max(6), feedback: z.string().trim().max(5000) });
const callUrl = z.union([z.literal(''), z.url({ protocol: /^https$/ }).max(500)]);
const stageSchema = z.strictObject({ meetingAt: z.iso.datetime().nullable(), task: z.string().trim().max(5000), callUrl });
const attendanceSchema = z.strictObject({ attended: z.boolean() });
const pageSchema = z.object({ page: z.coerce.number().int().min(1).max(10_000).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20) });

/** The signed-in person's own trail: the user id always comes from the session. */
@Controller('trail')
export class TrailController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly trail: TrailService,
  ) {}

  @Get()
  async mine(@CurrentUser() user: AuthUser) {
    return { stages: await this.trail.trailOf(user.id) };
  }

  /** The ticked homework items and quiz answers, before handing in. */
  @Put(':stage/work')
  @HttpCode(204)
  async work(@CurrentUser() user: AuthUser, @Param('stage', stageParam) stage: number, @Body(new ZodValidationPipe(workSchema)) data: z.output<typeof workSchema>): Promise<void> {
    await this.prisma.progress.upsert({ where: { userId_stage: { userId: user.id, stage } }, create: { userId: user.id, stage, ...data }, update: data });
  }

  @Put(':stage/submission')
  @HttpCode(204)
  async submit(@CurrentUser() user: AuthUser, @Param('stage', stageParam) stage: number, @Body(new ZodValidationPipe(submissionSchema)) { text }: z.output<typeof submissionSchema>): Promise<void> {
    const data = { submission: text, submittedAt: new Date() };
    await this.prisma.progress.upsert({ where: { userId_stage: { userId: user.id, stage } }, create: { userId: user.id, stage, ...data }, update: data });
  }
}

/** Date and homework of each stage, for the whole class. */
@MentorOnly()
@Controller('stages')
export class StagesController {
  constructor(private readonly prisma: PrismaService) {}

  @Put(':stage')
  @HttpCode(204)
  async set(@Param('stage', stageParam) number: number, @Body(new ZodValidationPipe(stageSchema)) body: z.output<typeof stageSchema>): Promise<void> {
    const data = { meetingAt: body.meetingAt ? new Date(body.meetingAt) : null, task: body.task, callUrl: body.callUrl };
    await this.prisma.stage.upsert({ where: { number }, create: { number, ...data }, update: data });
  }
}

@MentorOnly()
@Controller('students')
export class StudentsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly trail: TrailService,
    private readonly config: AppConfig,
  ) {}

  /**
   * Students (every account that has signed in and is not a mentor), one page of them, and the numbers of the whole
   * class. "today" is the last meeting whose date has arrived.
   */
  @Get()
  async list(@Query(new ZodValidationPipe(pageSchema)) { page, pageSize }: z.output<typeof pageSchema>) {
    const where = { email: { notIn: this.config.mentorEmails } };
    const [users, stages] = await Promise.all([
      this.prisma.user.findMany({ where, include: { progress: true }, orderBy: [{ name: 'asc' }, { email: 'asc' }] }),
      this.prisma.stage.findMany(),
    ]);
    const soon = Date.now() + 12 * 3_600_000;
    const today = Math.max(0, ...stages.filter((s) => s.meetingAt && s.meetingAt.getTime() <= soon).map((s) => s.number));
    const all = users.map((u) => {
      const of = (n: number) => u.progress.find((p) => p.stage === n);
      const current = STAGE_NUMBERS.find((n) => !isDone(n, of(n))) ?? 6;
      const now = of(current);
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        done: STAGE_NUMBERS.filter((n) => isDone(n, of(n))).length,
        current,
        attended: now?.attended ?? false,
        delivered: Boolean(now?.submittedAt),
        started: Boolean(now && (now.checks.length > 0 || now.quiz.some((a) => a >= 0))),
        hrDone: isDone(0, of(0)),
        presentToday: of(today)?.attended ?? false,
        // The two mock interviews (meetings 1 and 5) are graded.
        waitingScore: [1, 5].filter((n) => of(n)?.attended && !of(n)?.scores.some(Boolean)).length,
      };
    });
    const summary = {
      today,
      hrDone: all.filter((s) => s.hrDone).length,
      presentToday: all.filter((s) => s.presentToday).length,
      waitingScore: all.reduce((n, s) => n + s.waitingScore, 0),
      behind: today > 0 ? all.filter((s) => s.current < today).length : 0,
    };
    return { items: all.slice((page - 1) * pageSize, page * pageSize), total: all.length, page, pageSize, summary };
  }

  @Get(':id')
  async one(@Param('id', idParam) id: string) {
    const user = await this.student(id);
    return { id: user.id, name: user.name, email: user.email, stages: await this.trail.trailOf(user.id) };
  }

  @Put(':id/stages/:stage/attendance')
  @HttpCode(204)
  async attendance(@Param('id', idParam) id: string, @Param('stage', stageParam) stage: number, @Body(new ZodValidationPipe(attendanceSchema)) { attended }: z.output<typeof attendanceSchema>): Promise<void> {
    await this.student(id);
    await this.prisma.progress.upsert({ where: { userId_stage: { userId: id, stage } }, create: { userId: id, stage, attended }, update: { attended } });
  }

  @Put(':id/stages/:stage/review')
  @HttpCode(204)
  async review(@Param('id', idParam) id: string, @Param('stage', stageParam) stage: number, @Body(new ZodValidationPipe(reviewSchema)) data: z.output<typeof reviewSchema>): Promise<void> {
    await this.student(id);
    await this.prisma.progress.upsert({ where: { userId_stage: { userId: id, stage } }, create: { userId: id, stage, ...data }, update: data });
  }

  private async student(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user || this.config.mentorEmails.includes(AccessPolicy.normalize(user.email))) throw AppException.notFound();
    return user;
  }
}

@Module({ imports: [AuthModule], controllers: [TrailController, StagesController, StudentsController], providers: [TrailService] })
export class TrailModule {}
