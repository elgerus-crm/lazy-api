import { ROLE } from '@api/model/entity/role.entity.ts';
import { USER } from '@api/model/entity/user.entity.ts';
import type { IUser } from '@api/model/entity/user.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { GenericDataSourceService } from '@api/services/data/generic-data-source.service.ts';
import type { IGithubClient } from './github-client.ts';

export type User = EntityData<IUser>;

export function toUserId(githubId: number): string {
  return `github_${githubId}`;
}

/** Returns undefined if the user is not on the list. */
export async function findUser(
  dataSource: GenericDataSourceService,
  id: string,
): Promise<User | undefined> {
  const user = await dataSource.get<User>(USER, id);
  if (user.isOk) return user.data;
  if (user.error.code === 'not_found') return undefined;
  throw new Error(user.error.message);
}

/** Puts a GitHub account on the list, or changes only the role of someone who is on it. */
export async function addUser(
  github: IGithubClient,
  dataSource: GenericDataSourceService,
  login: string | undefined,
  role = 'user',
): Promise<User> {
  if (login === undefined || !/^[\w-]+$/.test(login)) {
    throw new Error('Usage: npm run user:add -- <github-username> [administrator]');
  }
  const knownRole = await dataSource.get(ROLE, role);
  if (!knownRole.isOk) throw new Error(`There is no role ${role}`);
  const profile = await github.findProfile(login);
  if (profile === undefined) throw new Error(`GitHub has no account ${login}`);

  const id = toUserId(profile.id);
  const existing = await findUser(dataSource, id);
  const saved =
    existing === undefined
      ? await dataSource.create<User>(USER, {
          id,
          name: profile.name,
          login: profile.login,
          role,
        })
      : await dataSource.update<User>(USER, id, { role });
  if (!saved.isOk) throw new Error(saved.error.message);
  return saved.data;
}
