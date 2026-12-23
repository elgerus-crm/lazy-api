import { existsSync } from 'node:fs';
import path from 'node:path';

/** Values that are already in the environment win over those in `.env`. */
export function readSettings(): NodeJS.ProcessEnv {
  const file = path.resolve(import.meta.dirname, '..', '.env');
  if (existsSync(file)) process.loadEnvFile(file);
  return process.env;
}

/** How many proxies are in front of the server, such as 1 for Nginx. */
export function readTrustedProxies({
  TRUSTED_PROXIES: text = '0',
}: Readonly<Record<string, string | undefined>>): number {
  const count = Number(text);
  if (!Number.isInteger(count) || count < 0) {
    throw new Error('TRUSTED_PROXIES must be a number such as 0 or 1; see .env.example');
  }
  return count;
}
