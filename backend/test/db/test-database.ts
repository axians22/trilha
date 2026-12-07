import { TEST_DATABASE_URL } from '../env.js';

/** The test database URL, refusing any database whose name does not end in "_test" (the suite wipes it). */
export function testDatabaseUrl(): string {
  const name = new URL(TEST_DATABASE_URL).pathname.replace(/^\//, '');
  if (!name.endsWith('_test')) throw new Error(`Refusing to use database "${name}" for tests: its name must end in "_test"`);
  return TEST_DATABASE_URL;
}
