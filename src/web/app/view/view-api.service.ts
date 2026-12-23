import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { IProblem } from '@api/model/metadata/general/problem.ts';

import type { IViewKey } from './view-key';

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
  loadEmpty(view: IViewKey): Observable<View> {
    return this.http.get<View>(this.getViewUrl(view));
  }

  list(view: IViewKey, offset: number, limit: number): Observable<View> {
    return this.http.get<View>(`${this.getViewUrl(view)}/records`, { params: { offset, limit } });
  }

  /** The server sets the id, and returns the view with the new record. */
  create(view: IViewKey, { uiEntityItems }: ViewEntity): Observable<View> {
    return this.http.post<View>(this.getViewUrl(view), { uiEntityItems });
  }

  load(view: IViewKey, entityId: string): Observable<View> {
    return this.http.get<View>(this.getUrl(view, entityId));
  }

  save(view: IViewKey, entity: ViewEntity): Observable<View> {
    return this.http.put<View>(this.getUrl(view, entity.id), entity);
  }

  /** Runs the rules of the event on the server, which saves nothing. */
  runEvent(
    view: IViewKey,
    entityId: string,
    event: IControlEvent,
  ): Observable<{ errors: IProblem[] }> {
    return this.http.post<{ errors: IProblem[] }>(`${this.getUrl(view, entityId)}/events`, event);
  }

  private getUrl(view: IViewKey, entityId: string): string {
    return `${this.getViewUrl(view)}/${encodeURIComponent(entityId)}`;
  }

  private getViewUrl({ area, viewId }: IViewKey): string {
    const root = area === 'system' ? '/api/v1/system/view' : '/api/v1/view';
    return `${root}/${encodeURIComponent(viewId)}`;
  }
}
