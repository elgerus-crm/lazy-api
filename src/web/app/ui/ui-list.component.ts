import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { IonButton } from '@ionic/angular';

import type { IItemState, IListState } from './ui.types';

/** Records as rows of a table. The first cell of a row opens it. */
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
  readonly selectedId = input<string>();
  /** A linked list has a visible title, and only its first rows. */
  readonly isLinked = input(false);
  readonly canOpen = input(true);
  /** Id of the record that the user wants to open. */
  readonly opened = output<string>();
  /** Number of the first record on the page that the user wants to see. */
  readonly pageTurned = output<number>();

  protected readonly rows = computed(() =>
    this.list().rows.map((row) => {
      const [first = '', ...others] = row.cells[this.item().id] ?? [];
      return { id: row.id, first: first || row.name || row.id, others };
    }),
  );
  protected readonly last = computed(() => this.list().offset + this.list().rows.length);
  protected readonly hasMore = computed(() => this.list().total > this.list().limit);
}
