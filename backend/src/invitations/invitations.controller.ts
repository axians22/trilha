import { Body, Controller, Delete, Get, HttpCode, Module, Param, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { MentorOnly } from '../auth/decorators.js';
import { ZodValidationPipe } from '../common/errors.js';
import { PrismaService } from '../prisma/prisma.service.js';

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
const createSchema = z.strictObject({ emails: z.array(email).min(1).max(100) });
const listSchema = z.object({ page: z.coerce.number().int().min(1).max(10_000).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20) });

/** Who a mentor invited. Removing an invitation cuts the access on the person's next request (AuthGuard). */
@MentorOnly()
@Controller('invitations')
export class InvitationsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@Query(new ZodValidationPipe(listSchema)) { page, pageSize }: z.output<typeof listSchema>) {
    const [items, total] = await Promise.all([
      this.prisma.invitation.findMany({ orderBy: [{ createdAt: 'desc' }, { email: 'asc' }], skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.invitation.count(),
    ]);
    return { items, total, page, pageSize };
  }

  @Post()
  @HttpCode(200)
  async create(@Body(new ZodValidationPipe(createSchema)) { emails }: z.output<typeof createSchema>) {
    const { count } = await this.prisma.invitation.createMany({ data: emails.map((e) => ({ email: e })), skipDuplicates: true });
    return { added: count };
  }

  @Delete(':email')
  @HttpCode(204)
  async remove(@Param('email', new ZodValidationPipe(email)) address: string): Promise<void> {
    await this.prisma.invitation.deleteMany({ where: { email: address } });
  }
}

@Module({ controllers: [InvitationsController] })
export class InvitationsModule {}
