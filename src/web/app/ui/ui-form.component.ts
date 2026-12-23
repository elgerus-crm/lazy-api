import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import type { ElementRef } from '@angular/core';

import { IonItem, IonList } from '@ionic/angular';

import { UiControlComponent } from './ui-control.component';
import type { IChoiceQuery, IControlState, IControlUse, IValueChange } from './ui.types';

/** The controls of one form. */
@Component({
  selector: 'app-ui-form',
  imports: [IonItem, IonList, UiControlComponent],
  template: `
    @if (heading()) {
      <h2 #title tabindex="-1">{{ heading() }}</h2>
    }
    <ion-list lines="none">
      @for (control of controls(); track control.id) {
        <ion-item>
          <app-ui-control
            [state]="control"
            (valueChange)="valueChange.emit({ control, value: $event })"
            (used)="used.emit({ control, event: $event })"
            (choicesSearched)="choicesSearched.emit({ control, query: $event })"
          />
        </ion-item>
      }
    </ion-list>
  `,
  styleUrl: './ui-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiFormComponent {
  readonly controls = input.required<readonly IControlState[]>();
  /** Name of the record, if the page also shows others. */
  readonly heading = input('');
  /** Whether the heading gets the focus and scrolls into view when the record changes. */
  readonly takesFocus = input(false);
  /** Id of the record. */
  readonly recordId = input('');
  readonly valueChange = output<IValueChange>();
  readonly used = output<IControlUse>();
  readonly choicesSearched = output<IChoiceQuery>();

  private readonly title = viewChild<ElementRef<HTMLElement>>('title');

  constructor() {
    effect(() => {
      this.recordId();
      const title = this.title();
      if (untracked(this.takesFocus)) title?.nativeElement.focus();
    });
  }
}
