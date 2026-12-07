import { resolve } from 'node:path';
import { Global, Module } from '@nestjs/common';
import { AppConfig, parseEnv } from './env.js';

/** Reads trilha/backend/.env (never in tests; the real environment wins) and validates it once. */
function loadConfig(): AppConfig {
  if (process.env.NODE_ENV !== 'test') {
    try {
      process.loadEnvFile(resolve(process.cwd(), '.env'));
    } catch {
      // Missing file: rely on the real environment.
    }
  }
  return new AppConfig(parseEnv(process.env));
}

@Global()
@Module({ providers: [{ provide: AppConfig, useFactory: loadConfig }], exports: [AppConfig] })
export class ConfigModule {}
