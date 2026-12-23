import { z } from 'zod';

const TIME_LIMIT_MS = 10_000;

const TokenSchema = z.object({ access_token: z.string().min(1) });
const ProfileSchema = z.object({
  id: z.int().positive(),
  login: z.string().min(1),
  name: z.string().nullish(),
});

export interface IGithubProfile {
  /** Number of the account. Unlike the login, it never changes. */
  id: number;
  login: string;
  name: string;
}

export interface ICodeExchange {
  clientId: string;
  clientSecret: string;
  code: string;
  codeVerifier: string;
  redirectUri: string;
}

export interface IGithubClient {
  /** Finishes a sign-in: exchanges the code and returns who signed in. */
  signIn(exchange: ICodeExchange): Promise<IGithubProfile>;
  /** Returns undefined if there is no such account. */
  findProfile(login: string): Promise<IGithubProfile | undefined>;
}

function toProfile(body: unknown): IGithubProfile {
  const { id, login, name } = ProfileSchema.parse(body);
  return { id, login, name: name?.trim() || login };
}

/** Requests to GitHub. Error messages contain no codes, tokens or secrets. */
export class GithubClient implements IGithubClient {
  async signIn(exchange: ICodeExchange): Promise<IGithubProfile> {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/json' },
      body: JSON.stringify({
        client_id: exchange.clientId,
        client_secret: exchange.clientSecret,
        code: exchange.code,
        code_verifier: exchange.codeVerifier,
        redirect_uri: exchange.redirectUri,
      }),
      signal: AbortSignal.timeout(TIME_LIMIT_MS),
    });
    // GitHub reports a wrong code with status 200 and an `error` instead of a token.
    const token = TokenSchema.safeParse(response.ok ? await response.json() : undefined);
    if (!token.success) throw new Error(`GitHub gave no token (status ${response.status})`);

    const profile = await this.request('/user', {
      authorization: `Bearer ${token.data.access_token}`,
    });
    if (!profile.ok) throw new Error(`GitHub gave no profile (status ${profile.status})`);
    return toProfile(await profile.json());
  }

  async findProfile(login: string): Promise<IGithubProfile | undefined> {
    const response = await this.request(`/users/${encodeURIComponent(login)}`);
    if (response.status === 404) return undefined;
    if (!response.ok) throw new Error(`GitHub answered with status ${response.status}`);
    return toProfile(await response.json());
  }

  private request(path: string, headers: Record<string, string> = {}): Promise<Response> {
    return fetch(`https://api.github.com${path}`, {
      headers: { accept: 'application/vnd.github+json', ...headers },
      signal: AbortSignal.timeout(TIME_LIMIT_MS),
    });
  }
}
