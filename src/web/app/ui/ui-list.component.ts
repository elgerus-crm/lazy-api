import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { IonButton } from '@ionic/angular';

import type { IItemState, IListState } from './ui.types';

/** Records as rows of a table. A click on a row selects it, and its first cell opens the record. */
@Component({
  selector: 'app-ui-list',
  imports: [IonButton],
  templateUrl: './ui-list.component.html',
  styleUrl: './ui-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiListComponent {
  readonly item = input.required<IItemState>();
  readonly list = input.required<IListState>();
  /** A linked list has a visible title, and only its first rows. */
  readonly isLinked = input(false);
  readonly canOpen = input(true);
  /** Id of the record that the user selected, but did not open. */
  readonly rowSelected = output<string>();
  /** Id of the record that the user wants to open. */
  readonly opened = output<string>();
  /** Number of the first record on the page that the user wants to see. */
  readonly pageTurned = output<number>();

  protected readonly rows = computed(() =>
    this.list().rows.map((row) => {
      const [first = '', ...others] = row.cells[this.item().id] ?? [];
      return { id: row.id, isSelected: row.isSelected, first: first || row.name || row.id, others };
    }),
  );
  /** The Tab key reaches one row; from there, the arrow keys lead to the others. */
  protected readonly tabStopId = computed(
    () => (this.rows().find(({ isSelected }) => isSelected) ?? this.rows()[0])?.id,
  );
  protected readonly last = computed(() => this.list().offset + this.list().rows.length);
  protected readonly hasMore = computed(() => this.list().total > this.list().limit);

  protected open(event: Event, id: string): void {
    // The row would report the same click again.
    event.stopPropagation();
    this.opened.emit(id);
  }

  protected useKey(event: KeyboardEvent, id: string): void {
    const row = event.currentTarget as HTMLElement;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const next = event.key === 'ArrowDown' ? row.nextElementSibling : row.previousElementSibling;
      (next as HTMLElement | null)?.focus();
    } else if (event.target === row && (event.key === 'Enter' || event.key === ' ')) {
      this.rowSelected.emit(id);
    } else {
      return;
    }
    // Otherwise the page would scroll too.
    event.preventDefault();
  }
}
