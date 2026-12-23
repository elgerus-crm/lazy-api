import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { IProblem } from '@api/model/metadata/general/problem.ts';

import type { IListRequest } from './list.actions';
import type { IChoice } from '../ui/ui.types';
import { getAreaPath } from './view-key';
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

/** Ids of the records before and after another one. */
export interface INeighbours {
  previousId?: string;
  nextId?: string;
}

export interface IFoundChoices {
  choices: IChoice[];
  /** Whether more of them match. */
  hasMore: boolean;
}

/** HTTP access to the view endpoints. */
@Injectable({ providedIn: 'root' })
export class ViewApiService {
  private readonly http = inject(HttpClient);

  /** An empty record with the fields, defaults and choices of the view. */
  loadEmpty(view: IViewKey): Observable<View> {
    return this.http.get<View>(this.getViewUrl(view));
  }

  list(request: IListRequest): Observable<View> {
    const { offset, limit, query, sort } = request;
    const params = {
      offset,
      limit,
      ...(query === undefined ? {} : { query }),
      ...(sort === undefined ? {} : { sort }),
    };
    return this.http.get<View>(`${this.getViewUrl(request)}/records`, { params });
  }

  /** The records around one, in a list with the given search and order. */
  findNeighbours(
    list: IViewKey,
    entityId: string,
    { query, sort }: { query?: string; sort?: string } = {},
  ): Observable<INeighbours> {
    const params = {
      ...(query === undefined ? {} : { query }),
      ...(sort === undefined ? {} : { sort }),
    };
    return this.http.get<INeighbours>(`${this.getUrl(list, entityId)}/neighbours`, { params });
  }

  searchChoices(view: IViewKey, attribute: string, query: string): Observable<IFoundChoices> {
    const url = `${this.getViewUrl(view)}/choices/${encodeURIComponent(attribute)}`;
    return this.http.get<IFoundChoices>(url, { params: { query } });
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

  delete(view: IViewKey, entityId: string): Observable<void> {
    return this.http.delete<void>(this.getUrl(view, entityId));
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
    return `/api/v1${getAreaPath(area)}/view/${encodeURIComponent(viewId)}`;
  }
}
