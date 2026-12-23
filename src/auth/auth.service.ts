import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

import { z } from 'zod';

import type { Result } from '@api/model/metadata/general/result.ts';
import type { GenericDataSourceService } from '@api/service/data/generic-data-source.service.ts';
import { loadUserAccess } from '@api/service/user-access.ts';
import type { IUserAccess } from '@api/service/user-access.ts';
import type { IAuthConfig } from './auth-config.ts';
import type { IGithubClient, IGithubProfile } from './github-client.ts';
import { readSignedValue, signValue } from './signed-value.ts';
import { findUser, toUserId } from './users.ts';
import type { User } from './users.ts';

export const SIGN_IN_TIME_MS = 10 * 60 * 1000;
export const SESSION_TIME_MS = 8 * 60 * 60 * 1000;
export const CALLBACK_PATH = '/api/v1/auth/callback';

/** Why a sign-in did not succeed. The sign-in page explains each one. */
export type SignInError = 'cancelled' | 'not_allowed' | 'failed';

export interface ISignInStart {
  /** Address at GitHub that the browser must open. */
  location: string;
  /** Cookie that the browser must send back when it returns. */
  cookie: string;
}

export interface ISignInResult {
  /** Cookie of the session. */
  cookie: string;
  returnTo: string;
}

const SignInSchema = z.object({
  state: z.string(),
  codeVerifier: z.string(),
  returnTo: z.string(),
});
const SessionSchema = z.object({ userId: z.string() });

function createSecret(): string {
  return randomBytes(32).toString('base64url');
}

function isEqual(left: string, right: string): boolean {
  const [leftBytes, rightBytes] = [Buffer.from(left), Buffer.from(right)];
  return leftBytes.length === rightBytes.length && timingSafeEqual(leftBytes, rightBytes);
}

/** Signs users in with GitHub and recognises them afterwards. It keeps no state on the server. */
export class AuthService {
  readonly appOrigin: string;
  private readonly config: IAuthConfig;
  private readonly github: IGithubClient;
  private readonly dataSource: GenericDataSourceService;
  private readonly now: () => number;

  constructor(
    config: IAuthConfig,
    github: IGithubClient,
    dataSource: GenericDataSourceService,
    now: () => number = Date.now,
  ) {
    this.appOrigin = config.appOrigin;
    this.config = config;
    this.github = github;
    this.dataSource = dataSource;
    this.now = now;
  }

  /** Returns undefined if `returnTo` is not a page of the application. */
  start(returnTo: string): ISignInStart | undefined {
    const page = this.toLocalPath(returnTo);
    if (page === undefined) return undefined;

    const state = createSecret();
    const codeVerifier = createSecret();
    const location = new URL('https://github.com/login/oauth/authorize');
    location.search = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.redirectUri,
      state,
      code_challenge: createHash('sha256').update(codeVerifier).digest('base64url'),
      code_challenge_method: 'S256',
    }).toString();
    const data = { state, codeVerifier, returnTo: page };
    return {
      location: location.href,
      cookie: this.sign('sign-in', data, SIGN_IN_TIME_MS),
    };
  }

  /** `cookie` is the one from `start`. It proves that this browser started the sign-in. */
  async finish(
    code: string | undefined,
    state: string | undefined,
    cookie: string | undefined,
  ): Promise<Result<ISignInResult, SignInError>> {
    const started = SignInSchema.safeParse(this.read('sign-in', cookie));
    if (!started.success || state === undefined || !isEqual(started.data.state, state)) {
      return { isOk: false, error: 'failed' };
    }
    if (code === undefined) return { isOk: false, error: 'cancelled' };

    let profile: IGithubProfile;
    try {
      profile = await this.github.signIn({
        clientId: this.config.clientId,
        clientSecret: this.config.clientSecret,
        code,
        codeVerifier: started.data.codeVerifier,
        redirectUri: this.redirectUri,
      });
    } catch (error) {
      console.error('Sign-in with GitHub failed:', String(error));
      return { isOk: false, error: 'failed' };
    }
    const user = await findUser(this.dataSource, toUserId(profile.id));
    if (user === undefined) return { isOk: false, error: 'not_allowed' };
    return {
      isOk: true,
      data: { cookie: this.createSession(user.id), returnTo: started.data.returnTo },
    };
  }

  createSession(userId: string): string {
    return this.sign('session', { userId }, SESSION_TIME_MS);
  }

  /** Reads the list every time, so someone who is removed from it is blocked immediately. */
  async getUser(cookie: string | undefined): Promise<User | undefined> {
    const session = SessionSchema.safeParse(this.read('session', cookie));
    return session.success ? findUser(this.dataSource, session.data.userId) : undefined;
  }

  /** Reads the tables every time, so a change works with the next request. */
  getAccess(user: User): Promise<IUserAccess> {
    return loadUserAccess(this.dataSource, user);
  }

  private get redirectUri(): string {
    return `${this.appOrigin}${CALLBACK_PATH}`;
  }

  /** WHY: a link could otherwise use the sign-in to lead users to another site. */
  private toLocalPath(returnTo: string): string | undefined {
    if (!returnTo.startsWith('/') || !URL.canParse(returnTo, this.appOrigin)) return undefined;
    const url = new URL(returnTo, this.appOrigin);
    return url.origin === this.appOrigin ? `${url.pathname}${url.search}` : undefined;
  }

  private sign(purpose: string, data: unknown, duration: number): string {
    return signValue(this.config.sessionSecret, purpose, data, this.now() + duration);
  }

  private read(purpose: string, cookie: string | undefined): unknown {
    return readSignedValue(this.config.sessionSecret, purpose, cookie, this.now());
  }
}
