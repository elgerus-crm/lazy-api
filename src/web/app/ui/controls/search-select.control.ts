import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { IonInput } from '@ionic/angular';

import type { IChoice } from '../ui.types';
import { UiControlDirective } from './ui-control.directive';

/**
 * One of many choices, which the user finds by typing a part of the name.
 * WHY not in a window above the page: cards and items cut off everything that is larger than them.
 */
@Component({
  selector: 'app-search-select-control',
  imports: [IonInput],
  templateUrl: './search-select.control.html',
  styleUrls: ['./control.css', './search-select.control.css'],
  host: { '(focusout)': 'leave($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchSelectControl extends UiControlDirective {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly shown = viewChild.required('shown', { read: ElementRef });

  protected readonly isOpen = signal(false);
  protected readonly text = signal('');
  /** Position of the choice that the Enter key takes. */
  protected readonly active = signal(0);
  protected readonly label = computed(
    () => this.state().choices.find(({ id }) => id === this.state().value)?.label ?? '',
  );
  /** Without a text, the choices that came with the record are enough. */
  protected readonly choices = computed((): readonly IChoice[] => {
    const { choices, search, isRequired } = this.state();
    if (this.text() !== '') return search?.choices ?? [];
    return isRequired ? choices : [{ id: '', label: 'None' }, ...choices];
  });
  protected readonly message = computed(() => {
    const { search } = this.state();
    if (this.text() === '') return 'Type to find more.';
    if (search === undefined || search.status === 'loading') return 'Searching...';
    if (search.status === 'error') return 'The search failed. Try again.';
    if (search.choices.length === 0) return 'Nothing found.';
    return search.hasMore ? 'Type more to see the others.' : '';
  });

  constructor() {
    super();
    effect(() => this.field()?.nativeElement.focus());
  }

  protected getOptionId(index: number): string {
    return `${this.state().id}-option-${index}`;
  }

  protected open(): void {
    if (this.state().isDisabled || this.isOpen()) return;
    this.text.set('');
    this.active.set(
      Math.max(
        this.choices().findIndex(({ id }) => id === this.state().value),
        0,
      ),
    );
    this.isOpen.set(true);
  }

  protected openWithKey(event: KeyboardEvent): void {
    if (!['Enter', ' ', 'ArrowDown'].includes(event.key)) return;
    // The Enter key would save the form.
    event.preventDefault();
    this.open();
  }

  protected search(event: Event): void {
    const text = (event.target as HTMLInputElement).value.trim();
    if (text === this.text()) return;
    this.text.set(text);
    this.active.set(0);
    if (text !== '') this.choicesSearched.emit(text);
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
        const isOld = this.text() !== '' && this.state().search?.status !== 'ready';
        if (choice !== undefined && !isOld) this.pick(choice);
        break;
      }
      case 'Escape':
        this.close();
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  protected pick({ id }: IChoice): void {
    if (id !== this.state().value) this.choose(id);
    this.close();
  }

  /** The user went to another field. */
  protected leave({ relatedTarget }: FocusEvent): void {
    if (relatedTarget instanceof Node && this.host.nativeElement.contains(relatedTarget)) return;
    this.isOpen.set(false);
    this.use('blur');
  }

  private move(index: number): void {
    this.active.set(index);
    const option = this.host.nativeElement.querySelectorAll('[role=option]')[index];
    option?.scrollIntoView({ block: 'nearest' });
  }

  private close(): void {
    // The focus goes first. Otherwise it would leave the control together with the search field.
    void (this.shown().nativeElement as HTMLIonInputElement).setFocus();
    this.isOpen.set(false);
  }
}
