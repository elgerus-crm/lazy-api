import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  linkedSignal,
} from '@angular/core';

import {
  IonButton,
  IonButtons,
  IonBackButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonFooter,
  IonHeader,
  IonText,
} from '@ionic/angular';

import { NEW_RECORD } from './ui.types';
import { toLayout } from './slot-layout';
import { UiFormComponent } from './ui-form.component';
import { UiListComponent } from './ui-list.component';
import type {
  IChoiceQuery,
  IControlUse,
  IItemState,
  IListCriteria,
  IOtherRecord,
  IPagePath,
  IPageState,
  IRowSelection,
  IValueChange,
  LinkChange,
} from './ui.types';

function toSelection({ id, linked }: IItemState, recordId: string): IRowSelection {
  return linked === undefined ? { recordId } : { recordId, linkedItemId: id };
}

/** A page with a header with buttons, the items of a view in their slots, and messages at the bottom. */
@Component({
  selector: 'app-ui-view-shell',
  imports: [
    IonButton,
    IonButtons,
    IonBackButton,
    IonCard,
    IonCardContent,
    IonContent,
    IonFooter,
    IonHeader,
    IonText,
    UiFormComponent,
    UiListComponent,
  ],
  templateUrl: './ui-view-shell.component.html',
  styleUrl: './ui-view-shell.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiViewShellComponent {
  readonly page = input.required<IPageState>();
  readonly path = input.required<IPagePath>();
  readonly signInAddress = input.required<string>();
  readonly valueChange = output<IValueChange>();
  readonly used = output<IControlUse>();
  readonly choicesSearched = output<IChoiceQuery>();
  readonly saved = output();
  readonly deleted = output();
  readonly created = output();
  /** Id of the record that the user wants to open. */
  readonly opened = output<string>();
  readonly rowSelected = output<IRowSelection>();
  readonly pageTurned = output<number>();
  readonly criteriaChange = output<IListCriteria>();
  readonly linkChange = output<LinkChange>();
  readonly otherOpened = output<IOtherRecord>();
  /** The user wants to go to the list to which the record belongs. */
  readonly listOpened = output();

  // WHY: a signal of its own changes only with the view. The page changes with every key.
  private readonly viewId = computed(() => this.page().viewId);
  /** Whether the user opened a record in this view, which then takes the focus. */
  protected readonly hasChosen = linkedSignal({
    source: this.viewId,
    computation: () => false,
  });
  protected readonly layout = computed(() => toLayout(this.page().slots, this.page().items));
  protected readonly isBusy = computed(() => ['saving', 'deleting'].includes(this.page().status));
  protected readonly hasNoRecords = computed(
    () =>
      this.page().viewType === 'main' &&
      this.page().status === 'ready' &&
      this.page().record === undefined &&
      this.page().list.total === 0,
  );
  /** A page of one record has its name as title. In a list, the form has it as heading. */
  protected readonly title = computed(() => {
    const { viewType, title } = this.page();
    return (viewType === 'main' && this.recordName()) || title;
  });
  protected readonly heading = computed(() =>
    this.page().viewType === 'main' ? '' : this.recordName(),
  );
  protected readonly hasMessage = computed(
    () => this.page().message !== '' || !['ready', 'deleted', 'error'].includes(this.page().status),
  );
  private readonly recordName = computed(() => {
    const { record } = this.page();
    if (record === undefined) return '';
    return record.isNew ? 'New record' : record.name || record.id;
  });

  constructor() {
    effect(() => {
      for (const { id, slotNumber } of this.layout().misplaced) {
        console.warn(`View item ${id} is at the end, because slot ${slotNumber} does not exist`);
      }
    });
  }

  /** Opens the record of a row, which is then also the selected one. */
  protected open(item: IItemState, recordId: string): void {
    if (item.openView !== undefined) this.rowSelected.emit(toSelection(item, recordId));
    this.show(item, recordId);
  }

  /** Where the form is on the same page, selecting a record opens it. */
  protected select(item: IItemState, recordId: string): void {
    if (item.linked === undefined && item.openView === undefined) this.show(item, recordId);
    else this.rowSelected.emit(toSelection(item, recordId));
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.page().isMetadata) this.saved.emit();
  }

  protected create(): void {
    const list = this.page().items.find(({ linked, openView }) => !linked && openView);
    this.show(list, NEW_RECORD);
  }

  /** Opens an empty record that belongs to the open one. */
  protected add({ openView, parentField }: IItemState): void {
    const { record } = this.page();
    if (openView === undefined || parentField === undefined || record === undefined) return;
    const parent = { field: parentField, id: record.id };
    this.otherOpened.emit({ viewId: openView, recordId: NEW_RECORD, parent });
  }

  private show(item: IItemState | undefined, recordId: string): void {
    this.hasChosen.set(true);
    if (item?.openView !== undefined) {
      this.otherOpened.emit({ viewId: item.openView, recordId });
    } else if (recordId === NEW_RECORD) {
      this.created.emit();
    } else {
      this.opened.emit(recordId);
    }
  }
}
