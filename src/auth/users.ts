import { USER } from '@api/model/entity/user.entity.ts';
import type { UserRole } from '@api/model/entity/user-role.type.ts';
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

function toRole(text: string): UserRole {
  if (text === 'user' || text === 'administrator') return text;
  throw new Error(`Unknown role ${text}; use user or administrator`);
}

/** Puts a GitHub account on the list, or changes its role. */
export async function addUser(
  github: IGithubClient,
  dataSource: GenericDataSourceService,
  login: string | undefined,
  roleText = 'user',
): Promise<User> {
  if (login === undefined || !/^[\w-]+$/.test(login)) {
    throw new Error('Usage: npm run user:add -- <github-username> [administrator]');
  }
  const role = toRole(roleText);
  const profile = await github.findProfile(login);
  if (profile === undefined) throw new Error(`GitHub has no account ${login}`);
  const saved = await dataSource.upsert<User>(USER, {
    id: toUserId(profile.id),
    name: profile.name,
    login: profile.login,
    role,
  });
  if (!saved.isOk) throw new Error(saved.error.message);
  return saved.data;
}
