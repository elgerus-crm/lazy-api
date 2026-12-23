import type { IPageState } from '../ui/ui.types';
import type { IViewKey } from './view-key';

/** Where the router finds a record. In a list view, the list stays on the page. */
export interface IViewPath {
  commands: string[];
  queryParams: { record?: string };
}

export function toViewPath(
  { area, viewId }: IViewKey,
  viewType: IPageState['viewType'],
  recordId: string,
): IViewPath {
  const root = area === 'system' ? '/system/view' : '/view';
  return viewType === 'list'
    ? { commands: [root, viewId], queryParams: { record: recordId } }
    : { commands: [root, viewId, recordId], queryParams: {} };
}
