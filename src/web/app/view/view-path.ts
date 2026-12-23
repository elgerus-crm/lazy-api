import type { IPageState } from '../ui/ui.types';
import { getAreaPath } from './view-key';
import type { IViewKey } from './view-key';

/** Where the router finds a record. In a list view, the list stays on the page. */
export interface IViewPath {
  commands: string[];
  queryParams: { record?: string };
}

export function getViewCommands({ area, viewId }: IViewKey): string[] {
  return [`${getAreaPath(area)}/view`, viewId];
}

export function toViewPath(
  view: IViewKey,
  viewType: IPageState['viewType'],
  recordId: string,
): IViewPath {
  const commands = getViewCommands(view);
  return viewType === 'list'
    ? { commands, queryParams: { record: recordId } }
    : { commands: [...commands, recordId], queryParams: {} };
}
