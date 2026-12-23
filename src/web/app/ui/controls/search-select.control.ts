import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { IonInput } from '@ionic/angular';

import { ChoicePanelComponent } from '../choice-panel.component';
import type { IChoice } from '../ui.types';
import { UiControlDirective } from './ui-control.directive';

/**
 * One of many choices, which the user finds by typing a part of the name.
 * WHY not in a window above the page: cards and items cut off everything that is larger than them.
 */
@Component({
  selector: 'app-search-select-control',
  imports: [ChoicePanelComponent, IonInput],
  templateUrl: './search-select.control.html',
  styleUrls: ['./control.css', './search-select.control.css'],
  host: { '(focusout)': 'leave($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchSelectControl extends UiControlDirective {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly shown = viewChild.required('shown', { read: ElementRef });

  protected readonly isOpen = signal(false);
  protected readonly label = computed(
    () => this.state().choices.find(({ id }) => id === this.state().value)?.label ?? '',
  );
  protected readonly firstChoices = computed((): readonly IChoice[] => {
    const { choices, isRequired } = this.state();
    return isRequired ? choices : [{ id: '', label: 'None' }, ...choices];
  });

  protected open(): void {
    if (!this.state().isDisabled) this.isOpen.set(true);
  }

  protected openWithKey(event: KeyboardEvent): void {
    if (!['Enter', ' ', 'ArrowDown'].includes(event.key)) return;
    // The Enter key would save the form.
    event.preventDefault();
    this.open();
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

  protected close(): void {
    // The focus goes first. Otherwise it would leave the control together with the search field.
    void (this.shown().nativeElement as HTMLIonInputElement).setFocus();
    this.isOpen.set(false);
  }
}
