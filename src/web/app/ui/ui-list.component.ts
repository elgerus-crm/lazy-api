import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

import { IonButton } from '@ionic/angular';

import { ChoicePanelComponent } from './choice-panel.component';
import type { IChoice, IColumn, IItemState, IListCriteria, IListState } from './ui.types';

/** Records as rows of a table. A click on a row selects it, and its first cell opens the record. */
@Component({
  selector: 'app-ui-list',
  imports: [ChoicePanelComponent, IonButton],
  templateUrl: './ui-list.component.html',
  styleUrl: './ui-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiListComponent {
  readonly item = input.required<IItemState>();
  readonly list = input.required<IListState>();
  /** A linked list has a visible title, and buttons to add records instead of a search. */
  readonly isLinked = input(false);
  readonly canOpen = input(true);
  /** Id of the record that the user selected, but did not open. */
  readonly rowSelected = output<string>();
  /** Id of the record that the user wants to open. */
  readonly opened = output<string>();
  /** Number of the first record on the page that the user wants to see. */
  readonly pageTurned = output<number>();

  readonly criteriaChange = output<IListCriteria>();
  /** The user wants to create a linked record. */
  readonly added = output();
  readonly linkSearched = output<string>();
  readonly linked = output<string>();
  readonly unlinked = output<string>();

  protected readonly isLinking = signal(false);

  protected readonly hasFilters = signal(false);
  protected readonly filterCount = computed(
    () => Object.values(this.list().criteria?.filters ?? {}).filter((value) => value !== '').length,
  );
  protected readonly isLimited = computed(
    () => this.filterCount() > 0 || (this.list().criteria?.search ?? '') !== '',
  );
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

  protected getOrder({ attributeName }: IColumn): 'ascending' | 'descending' | null {
    const sort = this.list().criteria?.sort;
    if (sort?.attributeName !== attributeName) return null;
    return sort.isDescending ? 'descending' : 'ascending';
  }

  protected search(event: Event): void {
    this.change({ search: (event.target as HTMLInputElement).value });
  }

  protected filter({ attributeName }: IColumn, event: Event): void {
    const { value } = event.target as HTMLInputElement | HTMLSelectElement;
    this.change({ filters: { ...this.list().criteria?.filters, [attributeName]: value } });
  }

  protected clear(): void {
    this.change({ search: '', filters: {} });
  }

  /** The first click sorts from A to Z, the second one from Z to A, and the third one not at all. */
  protected sort(column: IColumn): void {
    const { attributeName } = column;
    const order = this.getOrder(column);
    this.change({
      sort:
        order === 'descending' ? undefined : { attributeName, isDescending: order === 'ascending' },
    });
  }

  private change(changes: Partial<IListCriteria>): void {
    const { criteria } = this.list();
    if (criteria !== undefined) this.criteriaChange.emit({ ...criteria, ...changes });
  }

  protected link({ id }: IChoice): void {
    this.linked.emit(id);
    this.isLinking.set(false);
  }

  protected unlink(event: Event, id: string): void {
    // The row would report the same click again.
    event.stopPropagation();
    this.unlinked.emit(id);
  }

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
