import { computed, Directive, input, output } from '@angular/core';

import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';

import type { IControlState } from '../ui.types';

/** What every control receives and reports. */
@Directive({
  host: {
    '(click)': 'use("click")',
    '(mouseenter)': 'use("mouseOver")',
  },
})
export abstract class UiControlDirective {
  readonly state = input.required<IControlState>();
  readonly valueChange = output<string>();
  readonly used = output<UiEventType>();
  /** A text that the wanted choice contains. */
  readonly choicesSearched = output<string>();

  /** WHY the `ng-` classes: Ionic replaces its own classes with copies of them after each blur. */
  protected readonly classes = computed(() =>
    this.state().message === '' ? '' : 'ion-invalid ion-touched ng-invalid ng-touched',
  );

  protected use(event: UiEventType): void {
    if (!this.state().isDisabled) this.used.emit(event);
  }

  /** For controls in which the user types. */
  protected type(value: string | number | null | undefined): void {
    this.valueChange.emit(String(value ?? ''));
    this.use('keyChange');
  }

  /** For controls in which the user chooses. */
  protected choose(value: string): void {
    this.valueChange.emit(value);
    this.use('change');
  }
}
