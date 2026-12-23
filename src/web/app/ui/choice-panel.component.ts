import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';

import type { IChoice, IChoiceSearch } from './ui.types';

/** A search field with the choices that match. The keys work as in every combo box. */
@Component({
  selector: 'app-choice-panel',
  templateUrl: './choice-panel.component.html',
  styleUrl: './choice-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChoicePanelComponent {
  /** Makes the ids of the elements unique on the page. */
  readonly panelId = input.required<string>();
  readonly label = input.required<string>();
  /** Id of the current choice. */
  readonly value = input<string>();
  /** The choices before the user types. Without them, the panel searches at once. */
  readonly firstChoices = input<readonly IChoice[]>();
  readonly search = input<IChoiceSearch>();
  readonly searched = output<string>();
  readonly picked = output<IChoice>();
  /** The user wants to leave without a choice. */
  readonly closed = output();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  protected readonly text = signal('');
  private readonly hasFirst = computed(
    () => this.text() === '' && this.firstChoices() !== undefined,
  );
  protected readonly choices = computed((): readonly IChoice[] => {
    const first = this.text() === '' ? this.firstChoices() : undefined;
    return first ?? this.search()?.choices ?? [];
  });
  /** Position of the choice that the Enter key takes. */
  protected readonly active = linkedSignal(() => {
    const choices = this.choices();
    return Math.max(
      choices.findIndex(({ id }) => id === untracked(this.value)),
      0,
    );
  });
  protected readonly message = computed(() => {
    if (this.hasFirst()) return 'Type to find more.';
    const search = this.search();
    if (search === undefined || search.status === 'loading') return 'Searching...';
    if (search.status === 'error') return 'The search failed. Try again.';
    if (search.choices.length === 0) return 'Nothing found.';
    return search.hasMore ? 'Type to see the others.' : '';
  });

  constructor() {
    effect(() => {
      this.field().nativeElement.focus();
      untracked(() => {
        if (!this.hasFirst()) this.searched.emit('');
      });
    });
  }

  protected getOptionId(index: number): string {
    return `${this.panelId()}-option-${index}`;
  }

  protected type(event: Event): void {
    const text = (event.target as HTMLInputElement).value.trim();
    if (text === this.text()) return;
    this.text.set(text);
    if (!this.hasFirst()) this.searched.emit(text);
  }

  protected useKey(event: KeyboardEvent): void {
    const last = this.choices().length - 1;
    switch (event.key) {
      case 'ArrowDown':
        this.move(Math.min(this.active() + 1, last));
        break;
      case 'ArrowUp':
        this.move(Math.max(this.active() - 1, 0));
        break;
      case 'Enter': {
        const choice = this.choices()[this.active()];
        // WHY: the list still shows the choices for the text before.
        const isOld = !this.hasFirst() && this.search()?.status !== 'ready';
        if (choice !== undefined && !isOld) this.picked.emit(choice);
        break;
      }
      case 'Escape':
        this.closed.emit();
        break;
      default:
        return;
    }
    // The Enter key would save the form.
    event.preventDefault();
  }

  private move(index: number): void {
    this.active.set(index);
    const option = this.host.nativeElement.querySelectorAll('[role=option]')[index];
    option?.scrollIntoView({ block: 'nearest' });
  }
}
