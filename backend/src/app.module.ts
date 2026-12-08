import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule } from './config/config.module.js';
import { HealthModule } from './health/health.controller.js';
import { InvitationsModule } from './invitations/invitations.controller.js';
import { MeModule } from './me/me.controller.js';
import { TrailModule } from './trail/trail.controller.js';
import { PrismaModule } from './prisma/prisma.service.js';

@Module({ imports: [ConfigModule, PrismaModule, AuthModule, MeModule, InvitationsModule, TrailModule, HealthModule] })
export class AppModule {}
