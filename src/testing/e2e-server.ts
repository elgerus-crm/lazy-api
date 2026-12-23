import 'reflect-metadata';

import path from 'node:path';

import type { ICodeExchange, IGithubClient, IGithubProfile } from '@api/auth/github-client.ts';
import { PROFILE } from '@api/auth/testing/test-auth.ts';
import { hostWebApp } from '../server/host-web-app.ts';
import { ADMINISTRATOR_ID, startTestServer } from './test-server.ts';

const ADMINISTRATOR: IGithubProfile = {
  id: Number(ADMINISTRATOR_ID.replace('github_', '')),
  login: 'admin',
  name: 'Admin',
};
const PROFILES = new Map([
  ['user-code', PROFILE],
  ['administrator-code', ADMINISTRATOR],
  ['stranger-code', { id: 999, login: 'stranger', name: 'Stranger' }],
]);

/** GitHub for the browser tests: each code signs in another account. */
class BrowserTestGithub implements IGithubClient {
  signIn({ code }: ICodeExchange): Promise<IGithubProfile> {
    const profile = PROFILES.get(code);
    return profile === undefined
      ? Promise.reject(new Error(`Unknown code ${code}`))
      : Promise.resolve(profile);
  }

  findProfile(login: string): Promise<IGithubProfile | undefined> {
    return Promise.resolve([...PROFILES.values()].find((profile) => profile.login === login));
  }
}

// Starts the application for the browser tests: example data in a temporary folder, no real GitHub.
const port = Number(process.env.PORT);
const server = await startTestServer({
  port,
  appOrigin: `http://localhost:${port}`,
  github: new BrowserTestGithub(),
  addRoutes: (app) => {
    if (!hostWebApp(app, path.resolve('dist-e2e/browser'))) {
      throw new Error('Run "npm run build:e2e" first');
    }
  },
});
console.log(`Test server listening on http://localhost:${port}`);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => void server.stop().finally(() => process.exit()));
}
