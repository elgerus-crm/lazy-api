import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { GithubClient } from './github-client.ts';

const EXCHANGE = {
  clientId: 'id',
  clientSecret: 'top-secret',
  code: 'the-code',
  codeVerifier: 'verifier',
  redirectUri: 'http://localhost:4200/api/v1/auth/callback',
};
const TOKEN = { access_token: 'the-token', token_type: 'bearer', scope: '' };

const client = new GithubClient();

/** Answers the requests in order. */
function mockFetch(...answers: [status: number, body: unknown][]): jest.Spied<typeof fetch> {
  const mock = jest.spyOn(globalThis, 'fetch');
  for (const [status, body] of answers) {
    mock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));
  }
  return mock;
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('GithubClient', () => {
  it('exchanges the code and reads the profile', async () => {
    const mock = mockFetch([200, TOKEN], [200, { id: 1, login: 'octocat', name: null }]);
    expect(await client.signIn(EXCHANGE)).toEqual({ id: 1, login: 'octocat', name: 'octocat' });

    const [tokenRequest, profileRequest] = mock.mock.calls;
    expect(JSON.parse(tokenRequest?.[1]?.body as string)).toEqual({
      client_id: 'id',
      client_secret: 'top-secret',
      code: 'the-code',
      code_verifier: 'verifier',
      redirect_uri: EXCHANGE.redirectUri,
    });
    expect(profileRequest?.[0]).toBe('https://api.github.com/user');
    expect(profileRequest?.[1]?.headers).toMatchObject({ authorization: 'Bearer the-token' });
  });

  it.each([
    ['a wrong code', [[200, { error: 'bad_verification_code' }]]],
    ['a failure', [[500, {}]]],
    [
      'a rejected token',
      [
        [200, TOKEN],
        [401, {}],
      ],
    ],
  ] as [string, [number, unknown][]][])('reports %s without secrets', async (_case, answers) => {
    mockFetch(...answers);
    const error = await client.signIn(EXCHANGE).catch((reason: unknown) => String(reason));
    expect(error).toContain('GitHub gave no');
    expect(error).not.toMatch(/top-secret|the-code|the-token/);
  });

  it('finds a profile by its login', async () => {
    mockFetch([200, { id: 1, login: 'octocat', name: 'Octo' }], [404, {}], [403, {}]);
    expect(await client.findProfile('octocat')).toEqual({ id: 1, login: 'octocat', name: 'Octo' });
    expect(await client.findProfile('nobody')).toBeUndefined();
    await expect(client.findProfile('octocat')).rejects.toThrow('status 403');
  });
});
