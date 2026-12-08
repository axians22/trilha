import { Injectable } from '@nestjs/common';
import type { Progress } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

/** -1 = résumé and LinkedIn, 0 = the HR interview (neither has a meeting), 1 to 6 = the live meetings. */
export const STAGE_NUMBERS = [-1, 0, 1, 2, 3, 4, 5, 6] as const;

/** Done = attendance and homework; a stage without a meeting (0 and below) has no attendance, so the homework is enough. */
export const isDone = (stage: number, p?: Pick<Progress, 'attended' | 'submittedAt'>): boolean => Boolean(p?.submittedAt) && (stage <= 0 || Boolean(p?.attended));

@Injectable()
export class TrailService {
  constructor(private readonly prisma: PrismaService) {}

  /** The eight stages with what the mentor set and this person's progress. */
  async trailOf(userId: string) {
    const [stages, progress] = await Promise.all([this.prisma.stage.findMany(), this.prisma.progress.findMany({ where: { userId } })]);
    return STAGE_NUMBERS.map((number) => {
      const stage = stages.find((s) => s.number === number);
      const mine = progress.find((p) => p.stage === number);
      return {
        number,
        meetingAt: stage?.meetingAt ?? null,
        task: stage?.task ?? '',
        callUrl: stage?.callUrl ?? '',
        attended: mine?.attended ?? false,
        delivered: Boolean(mine?.submittedAt),
        checks: mine?.checks ?? [],
        quiz: mine?.quiz ?? [],
        scores: mine?.scores ?? [],
        feedback: mine?.feedback ?? '',
        submission: mine?.submission ?? null,
        done: isDone(number, mine),
      };
    });
  }
}
