import { Body, Controller, Get, HttpCode, Module, Param, Put, Query } from '@nestjs/common';
import { z } from 'zod';
import { AccessPolicy } from '../auth/access-policy.js';
import { AuthModule } from '../auth/auth.module.js';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser, MentorOnly } from '../auth/decorators.js';
import { AppException, ZodValidationPipe } from '../common/errors.js';
import { AppConfig } from '../config/env.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { isDone, TrailService } from './trail.service.js';

const stageParam = new ZodValidationPipe(z.string().regex(/^[0-6]$/).transform(Number));
const idParam = new ZodValidationPipe(z.uuid());
const submissionSchema = z.strictObject({ text: z.string().trim().min(1).max(5000) });
const stageSchema = z.strictObject({ meetingAt: z.iso.datetime().nullable(), task: z.string().trim().max(5000) });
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
    const data = { meetingAt: body.meetingAt ? new Date(body.meetingAt) : null, task: body.task };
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

  /** Students: every account that has signed in and is not a mentor. */
  @Get()
  async list(@Query(new ZodValidationPipe(pageSchema)) { page, pageSize }: z.output<typeof pageSchema>) {
    const where = { email: { notIn: this.config.mentorEmails } };
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({ where, include: { progress: true }, orderBy: [{ name: 'asc' }, { email: 'asc' }], skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.user.count({ where }),
    ]);
    const items = users.map((u) => ({ id: u.id, name: u.name, email: u.email, done: u.progress.filter((p) => isDone(p.stage, p)).length }));
    return { items, total, page, pageSize };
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

  private async student(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user || this.config.mentorEmails.includes(AccessPolicy.normalize(user.email))) throw AppException.notFound();
    return user;
  }
}

@Module({ imports: [AuthModule], controllers: [TrailController, StagesController, StudentsController], providers: [TrailService] })
export class TrailModule {}
