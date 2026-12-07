import { defineConfig } from 'prisma/config';

// Prisma 7 CLI config. The real environment wins, then trilha/backend/.env (loadEnvFile never overwrites).
try {
  process.loadEnvFile('.env');
} catch {
  // Missing file: rely on the real environment.
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // `prisma generate` needs no database, so a missing URL only fails commands that connect.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
