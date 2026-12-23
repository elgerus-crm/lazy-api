import type { GenericDataSourceService } from '@api/service/data/generic-data-source.service.ts';
import { AuthService } from '../auth.service.ts';
import type { ICodeExchange, IGithubClient, IGithubProfile } from '../github-client.ts';
import { toUserId } from '../users.ts';

export const PROFILE: IGithubProfile = { id: 583231, login: 'octocat', name: 'The Octocat' };
export const USER_ROW = {
  id: toUserId(PROFILE.id),
  name: PROFILE.name,
  login: PROFILE.login,
  role: 'user',
};

/** GitHub for tests: accepts only the code `good-code`. */
export class FakeGithub implements IGithubClient {
  readonly exchanges: ICodeExchange[] = [];
  profile = PROFILE;

  signIn(exchange: ICodeExchange): Promise<IGithubProfile> {
    this.exchanges.push(exchange);
    return exchange.code === 'good-code'
      ? Promise.resolve(this.profile)
      : Promise.reject(new Error('GitHub gave no token (status 200)'));
  }

  findProfile(login: string): Promise<IGithubProfile | undefined> {
    return Promise.resolve(login === this.profile.login ? this.profile : undefined);
  }
}

export function createTestAuth(
  dataSource: GenericDataSourceService,
  github: IGithubClient = new FakeGithub(),
  now?: () => number,
  appOrigin = 'http://localhost:4200',
): AuthService {
  const config = {
    clientId: 'client-id',
    clientSecret: 'client-secret',
    sessionSecret: 'a secret that is only used in tests',
    appOrigin,
  };
  return new AuthService(config, github, dataSource, now);
}
