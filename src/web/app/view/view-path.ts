import type { IPageState } from '../ui/ui.types';
import { getAreaPath } from './view-key';
import type { IViewKey, ViewArea } from './view-key';

/** Where the router finds a record. In a list view, the list stays on the page. */
export interface IViewPath {
  commands: string[];
  queryParams: { record?: string; parentField?: string; parentId?: string };
}

export function getViewCommands({ area, viewId }: IViewKey): string[] {
  return [`${getAreaPath(area)}/view`, viewId];
}

/** The view that an address opens, if it opens one. The opposite of `getViewCommands`. */
export function parseViewPath(path: string): IViewKey | undefined {
  const match = /^(?:\/(system|model\/[^/]+))?\/view\/([^/]+)/.exec(path);
  const viewId = match?.[2];
  if (viewId === undefined) return undefined;
  return { area: (match?.[1] ?? 'business') as ViewArea, viewId: decodeURIComponent(viewId) };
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
