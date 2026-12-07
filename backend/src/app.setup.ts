import type { INestApplication } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AllExceptionsFilter } from './common/errors.js';

/** The app-wide HTTP settings shared by main.ts and the tests. */
export function configureApp<T extends INestApplication>(app: T): T {
  app.setGlobalPrefix('api');
  const express = app as unknown as NestExpressApplication;
  express.useBodyParser('json', { limit: '64kb' });
  express.disable('x-powered-by');
  app.useGlobalFilters(new AllExceptionsFilter());
  return app;
}
