import { ChangeDetectionStrategy, Component, computed, effect, input, output } from '@angular/core';

import {
  IonButton,
  IonButtons,
  IonBackButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonFooter,
  IonHeader,
  IonMenuButton,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { NEW_RECORD } from './ui.types';
import { toLayout } from './slot-layout';
import { UiFormComponent } from './ui-form.component';
import { UiListComponent } from './ui-list.component';
import type { IControlUse, IItemState, IOtherRecord, IPageState, IValueChange } from './ui.types';

/** A page with a header, the items of a view in their slots, and a footer with buttons and messages. */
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
    IonMenuButton,
    IonText,
    IonTitle,
    IonToolbar,
    UiFormComponent,
    UiListComponent,
  ],
  templateUrl: './ui-view-shell.component.html',
  styleUrl: './ui-view-shell.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiViewShellComponent {
  readonly page = input.required<IPageState>();
  readonly signInAddress = input.required<string>();
  readonly valueChange = output<IValueChange>();
  readonly used = output<IControlUse>();
  readonly saved = output();
  readonly created = output();
  /** Id of the record that the user wants to open. */
  readonly opened = output<string>();
  readonly pageTurned = output<number>();
  readonly otherOpened = output<IOtherRecord>();

  protected readonly layout = computed(() => toLayout(this.page().slots, this.page().items));
  protected readonly isSaving = computed(() => this.page().status === 'saving');
  protected readonly hasNoRecords = computed(
    () =>
      this.page().viewType === 'main' &&
      this.page().status === 'ready' &&
      this.page().record === undefined &&
      this.page().list.total === 0,
  );
  protected readonly heading = computed(() => {
    const { viewType, record } = this.page();
    if (viewType === 'main' || record === undefined) return '';
    return record.isNew ? 'New record' : record.name || record.id;
  });

  constructor() {
    effect(() => {
      for (const { id, slotNumber } of this.layout().misplaced) {
        console.warn(`View item ${id} is at the end, because slot ${slotNumber} does not exist`);
      }
    });
  }

  protected open({ openView }: IItemState, recordId: string): void {
    if (openView === undefined) this.opened.emit(recordId);
    else this.otherOpened.emit({ viewId: openView, recordId });
  }

  protected create(): void {
    const list = this.page().items.find(({ linked, openView }) => !linked && openView);
    if (list === undefined) this.created.emit();
    else this.open(list, NEW_RECORD);
  }
}
