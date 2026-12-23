/** Views of business data, of system tables, which only administrators may use, or of another data model. */
export type ViewArea = 'business' | 'system' | `model/${string}`;

/** Which view is meant. Each area has its own endpoints and pages. */
export interface IViewKey {
  area: ViewArea;
  viewId: string;
}

/** The part of an address that comes before `view`. */
export function getAreaPath(area: ViewArea): string {
  return area === 'business' ? '' : `/${area}`;
}

export function isSameView(left: IViewKey | null, right: IViewKey | null): boolean {
  return left?.area === right?.area && left?.viewId === right?.viewId;
}
