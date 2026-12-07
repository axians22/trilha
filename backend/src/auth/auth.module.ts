import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AccessPolicy } from './access-policy.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { GoogleTokenVerifier } from './google-verifier.js';
import { OAuthController } from './oauth/oauth.controller.js';
import { OAuthService } from './oauth/oauth.service.js';
import { OAUTH_ENDPOINTS, OAUTH_ENDPOINTS_DEFAULT } from './oauth/providers.js';
import { SessionService } from './session.service.js';
import { UsersService } from './users.service.js';

@Module({
  controllers: [AuthController, OAuthController],
  providers: [AccessPolicy, GoogleTokenVerifier, SessionService, UsersService, OAuthService, { provide: OAUTH_ENDPOINTS, useValue: OAUTH_ENDPOINTS_DEFAULT }, { provide: APP_GUARD, useClass: AuthGuard }],
  exports: [AccessPolicy, SessionService, UsersService],
})
export class AuthModule {}
