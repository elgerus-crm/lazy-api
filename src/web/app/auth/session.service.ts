import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { IUser } from '@api/model/entity/user.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';

export type User = EntityData<IUser>;

/** HTTP access to the sign-in endpoints. */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly http = inject(HttpClient);

  getUser(): Observable<User> {
    return this.http.get<User>('/api/v1/auth/me');
  }

  signOut(): Observable<void> {
    return this.http.post<void>('/api/v1/auth/logout', null);
  }
}
