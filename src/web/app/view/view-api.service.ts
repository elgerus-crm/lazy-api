import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { IProblem } from '@api/model/metadata/general/problem.ts';

export type View = EntityData<IUiView>;
export type ViewEntity = EntityData<IUiViewEntity>;

/** What the user did with a control, and the values that are not saved yet. */
export interface IControlEvent {
  viewItemId: string;
  controlId: string;
  event: UiEventType;
  attributes: { id: string; value: string }[];
}

/** HTTP access to the view endpoints. */
@Injectable({ providedIn: 'root' })
export class ViewApiService {
  private readonly http = inject(HttpClient);

  /** An empty record with the fields, defaults and choices of the view. */
  loadEmpty(viewId: string): Observable<View> {
    return this.http.get<View>(this.getViewUrl(viewId));
  }

  list(viewId: string, offset: number, limit: number): Observable<View> {
    return this.http.get<View>(`${this.getViewUrl(viewId)}/records`, { params: { offset, limit } });
  }

  /** The server sets the id, and returns the view with the new record. */
  create(viewId: string, { uiEntityItems }: ViewEntity): Observable<View> {
    return this.http.post<View>(this.getViewUrl(viewId), { uiEntityItems });
  }

  load(viewId: string, entityId: string): Observable<View> {
    return this.http.get<View>(this.getUrl(viewId, entityId));
  }

  save(viewId: string, entity: ViewEntity): Observable<View> {
    return this.http.put<View>(this.getUrl(viewId, entity.id), entity);
  }

  /** Runs the rules of the event on the server, which saves nothing. */
  runEvent(
    viewId: string,
    entityId: string,
    event: IControlEvent,
  ): Observable<{ errors: IProblem[] }> {
    return this.http.post<{ errors: IProblem[] }>(`${this.getUrl(viewId, entityId)}/events`, event);
  }

  private getUrl(viewId: string, entityId: string): string {
    return `${this.getViewUrl(viewId)}/${encodeURIComponent(entityId)}`;
  }

  private getViewUrl(viewId: string): string {
    return `/api/v1/view/${encodeURIComponent(viewId)}`;
  }
}
