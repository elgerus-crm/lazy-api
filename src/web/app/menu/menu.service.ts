import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { IUiMenuItem } from '@api/model/entity/ui-menu-item.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';

import type { IViewKey } from '../view/view-key';

export type MenuItem = EntityData<IUiMenuItem>;

/** The view that a menu entry opens. */
export function toViewKey({ id, area, model }: MenuItem): IViewKey {
  return { area: model === undefined ? area : `model/${model.id}`, viewId: id };
}

/** HTTP access to the menu. */
@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly http = inject(HttpClient);

  load(): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>('/api/v1/menu');
  }
}
