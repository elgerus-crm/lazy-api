import { z } from 'zod';

const SettingsSchema = z.object({
  GITHUB_CLIENT_ID: z.string().min(1),
  GITHUB_CLIENT_SECRET: z.string().min(1),
  SESSION_SECRET: z.string().min(32),
  APP_URL: z.url({ protocol: /^https?$/ }),
});

const HINTS: Record<string, string> = {
  GITHUB_CLIENT_ID: 'is missing',
  GITHUB_CLIENT_SECRET: 'is missing',
  SESSION_SECRET: 'needs at least 32 characters',
  APP_URL: 'must be an address such as http://localhost:3000',
};

export interface IAuthConfig {
  clientId: string;
  clientSecret: string;
  sessionSecret: string;
  /** Protocol, host and port of the application, without a path. */
  appOrigin: string;
}

/** Throws an error that names every wrong setting, but never its value. */
export function readAuthConfig(
  environment: Readonly<Record<string, string | undefined>>,
): IAuthConfig {
  const settings = SettingsSchema.safeParse(environment);
  if (!settings.success) {
    const names = new Set(settings.error.issues.map((issue) => String(issue.path[0])));
    const problems = [...names].map((name) => `- ${name} ${HINTS[name] ?? 'is wrong'}`);
    throw new Error(`Wrong settings; see .env.example:\n${problems.join('\n')}`);
  }
  const { GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, SESSION_SECRET, APP_URL } = settings.data;
  return {
    clientId: GITHUB_CLIENT_ID,
    clientSecret: GITHUB_CLIENT_SECRET,
    sessionSecret: SESSION_SECRET,
    appOrigin: new URL(APP_URL).origin,
  };
}
