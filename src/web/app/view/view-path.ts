import type { IPageState } from '../ui/ui.types';

/** Where the router finds a record. In a list view, the list stays on the page. */
export interface IViewPath {
  commands: string[];
  queryParams: { record?: string };
}

export function toViewPath(
  viewId: string,
  viewType: IPageState['viewType'],
  recordId: string,
): IViewPath {
  return viewType === 'list'
    ? { commands: ['/view', viewId], queryParams: { record: recordId } }
    : { commands: ['/view', viewId, recordId], queryParams: {} };
}
