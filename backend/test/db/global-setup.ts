import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { testDatabaseUrl } from './test-database.js';

const backendDir = fileURLToPath(new URL('../..', import.meta.url));

/** Applies every migration to trilha_test (created if needed). Needs the database: docker compose up -d db (trilha root). */
export default function setup(): void {
  try {
    execFileSync('npx', ['prisma', 'migrate', 'deploy'], { cwd: backendDir, env: { ...process.env, DATABASE_URL: testDatabaseUrl() }, stdio: 'pipe' });
  } catch (err) {
    const output = (err as { stderr?: Buffer }).stderr?.toString() ?? '';
    throw new Error(`prisma migrate deploy failed on the test database (is it running? docker compose up -d db)\n${output}`, { cause: err });
  }
}
