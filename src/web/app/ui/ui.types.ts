import type { ControlType } from '@api/model/entity/control-type.type.ts';
import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { ViewItemType } from '@api/model/entity/view-item-type.type.ts';

/** Takes the place of the id while a record is being created. */
export const NEW_RECORD = 'new';

export interface IChoice {
  id: string;
  label: string;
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
  /** What is wrong with the value, if anything. */
  message: string;
}

export interface IValueChange {
  control: IControlState;
  value: string;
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

/** One part of a page. A form has controls, and a list has columns. */
export interface IItemState {
  id: string;
  name: string;
  itemType: ViewItemType;
  slotNumber: number;
  controls: readonly IControlState[];
  columns: readonly string[];
  /** Set if the item lists records that belong to the open one. */
  linked?: IListState;
  /** Id of another view that opens a row, if there is one. */
  openView?: string;
}

/** A record that the user wants to open in another view. */
export interface IOtherRecord {
  viewId: string;
  recordId: string;
}

export interface IListRow {
  id: string;
  name: string;
  /** Texts in the order of the columns. */
  cells: Readonly<Record<string, readonly string[]>>;
}

export interface IListState {
  rows: readonly IListRow[];
  offset: number;
  limit: number;
  total: number;
  isLoading: boolean;
}

export interface IPageState {
  title: string;
  viewType: 'list' | 'main';
  /** Whether a new record can be saved with these forms. */
  canCreate: boolean;
  slots: readonly ISlot[];
  items: readonly IItemState[];
  list: IListState;
  /** The open record; undefined if there is none, or if it is not loaded yet. */
  record: { id: string; name: string; isNew: boolean } | undefined;
  status: 'loading' | 'ready' | 'saving' | 'saved' | 'error';
  message: string;
  isSignedOut: boolean;
  previousId: string | undefined;
  nextId: string | undefined;
}
