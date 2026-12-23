import { existsSync } from 'node:fs';
import path from 'node:path';

/** Values that are already in the environment win over those in `.env`. */
export function readSettings(): NodeJS.ProcessEnv {
  const file = path.resolve(import.meta.dirname, '..', '.env');
  if (existsSync(file)) process.loadEnvFile(file);
  return process.env;
}
