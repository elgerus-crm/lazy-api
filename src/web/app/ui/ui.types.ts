import type { ControlType } from '@api/model/entity/control-type.type.ts';
import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { ViewItemType } from '@api/model/entity/view-item-type.type.ts';

/** Takes the place of the id while a record is being created. */
export const NEW_RECORD = 'new';

export interface IChoice {
  id: string;
  label: string;
}

/** What the user searches among the choices of a field, and what the server found. */
export interface IChoiceSearch {
  query: string;
  choices: readonly IChoice[];
  hasMore: boolean;
  status: 'loading' | 'ready' | 'error';
}

/** Everything that is needed to draw one control. */
export interface IControlState {
  id: string;
  viewItemId: string;
  attributeName: string;
  controlType: ControlType;
  label: string;
  value: string;
  isNumber: boolean;
  isRequired: boolean;
  isDisabled: boolean;
  choices: readonly IChoice[];
  /** Whether the server has other choices, which the user can search. */
  hasMoreChoices?: boolean;
  search?: IChoiceSearch;
  /** What is wrong with the value, if anything. */
  message: string;
}

export interface IValueChange {
  control: IControlState;
  value: string;
}

export interface IChoiceQuery {
  control: IControlState;
  query: string;
}

export interface IControlUse {
  control: IControlState;
  event: UiEventType;
}

export interface ISlot {
  slotNumber: number;
  row: number;
  column: number;
  columnSpan: number;
}

export interface IColumn {
  attributeName: string;
  label: string;
  /** How its values are compared; undefined if they cannot be. */
  valueType?: 'string' | 'number' | 'boolean' | 'date';
  isSortable: boolean;
}

/** Which records of a list the user wants to see, and in which order. */
export interface IListCriteria {
  /** A text that any column can contain. */
  search: string;
  /** What the user typed for each column, by attribute name. */
  filters: Readonly<Record<string, string>>;
  sort?: { attributeName: string; isDescending: boolean };
}

/** One part of a page. A form has controls, and a list has columns. */
export interface IItemState {
  id: string;
  name: string;
  itemType: ViewItemType;
  slotNumber: number;
  controls: readonly IControlState[];
  columns: readonly IColumn[];
  /** Set if the item lists records that belong to the open one. */
  linked?: IListState;
  /** Id of another view that opens a row, if there is one. */
  openView?: string;
  /** Field of a new linked record for the id of the open one, if such records can be created. */
  parentField?: string;
  /** Whether existing records can be linked and unlinked. */
  canLink?: boolean;
  /** The last search for records to link. */
  linkSearch?: IChoiceSearch;
}

/** A record that the user wants to open in another view. */
export interface IOtherRecord {
  viewId: string;
  recordId: string;
  /** The record to which a new one belongs. */
  parent?: IParent;
}

export interface IParent {
  /** Field of the new record that contains the id. */
  field: string;
  id: string;
}

/** What the user wants to do with the links of the open record. */
export type LinkChange =
  | { kind: 'page'; viewItemId: string; offset: number }
  | { kind: 'search'; viewItemId: string; query: string }
  | { kind: 'link' | 'unlink'; viewItemId: string; recordId: string };

/** A row that the user selected, without opening its record. */
export interface IRowSelection {
  recordId: string;
  /** Id of the view item, for a list of linked records. */
  linkedItemId?: string;
}

export interface IListRow {
  id: string;
  name: string;
  /** At most one row of a list is selected. */
  isSelected: boolean;
  /** Texts in the order of the columns. */
  cells: Readonly<Record<string, readonly string[]>>;
}

export interface IListState {
  rows: readonly IListRow[];
  offset: number;
  limit: number;
  total: number;
  isLoading: boolean;
  /** Undefined if the list cannot be searched. */
  criteria?: IListCriteria;
}

/** Where a page is. */
export interface IPagePath {
  /** Names of the groups that contain the page, from the outside to the inside. */
  parents: readonly string[];
  /** The list to which the open record belongs, if that is another page. */
  list?: { name: string; address: string };
}

export interface IPageState {
  /** Empty until the view is loaded. */
  viewId: string;
  title: string;
  viewType: 'list' | 'main';
  /** Whether a new record can be saved with these forms. */
  canCreate: boolean;
  /** Whether the open record can be deleted. */
  canDelete: boolean;
  /** Whether the page edits the description of the screens, which only its button saves. */
  isMetadata: boolean;
  slots: readonly ISlot[];
  items: readonly IItemState[];
  list: IListState;
  /** The open record; undefined if there is none, or if it is not loaded yet. */
  record: { id: string; name: string; isNew: boolean } | undefined;
  status: 'loading' | 'ready' | 'saving' | 'saved' | 'deleting' | 'deleted' | 'error';
  message: string;
  isSignedOut: boolean;
  previousId: string | undefined;
  nextId: string | undefined;
}
