import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';

export type View = EntityData<IUiView>;
export type ViewEntity = EntityData<IUiViewEntity>;

/** HTTP access to the view endpoints. */
@Injectable({ providedIn: 'root' })
export class ViewApiService {
  private readonly http = inject(HttpClient);

  load(viewId: string, entityId: string): Observable<View> {
    return this.http.get<View>(this.getUrl(viewId, entityId));
  }

  save(viewId: string, entity: ViewEntity): Observable<View> {
    return this.http.put<View>(this.getUrl(viewId, entity.id), entity);
  }

  private getUrl(viewId: string, entityId: string): string {
    return `/api/v1/view/${encodeURIComponent(viewId)}/${encodeURIComponent(entityId)}`;
  }
}
