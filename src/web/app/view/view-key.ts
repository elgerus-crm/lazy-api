/** Views of business data, or of system tables, which only administrators may use. */
export type ViewArea = 'business' | 'system';

/** Which view is meant. Each area has its own endpoints and pages. */
export interface IViewKey {
  area: ViewArea;
  viewId: string;
}

export function isSameView(left: IViewKey | null, right: IViewKey | null): boolean {
  return left?.area === right?.area && left?.viewId === right?.viewId;
}
