import { ChangeDetectionStrategy, Component } from '@angular/core';

import { IonToggle } from '@ionic/angular';

import { UiControlDirective } from './ui-control.directive';

/** A yes or no as a switch. */
@Component({
  selector: 'app-toggle-control',
  imports: [IonToggle],
  template: `
    <ion-toggle
      [name]="state().attributeName"
      [attr.required]="state().isRequired ? '' : null"
      [disabled]="state().isDisabled"
      [errorText]="state().message"
      [class]="classes()"
      (ionFocus)="use('focus')"
      (ionBlur)="use('blur')"
      [checked]="state().value === 'true'"
      (ionChange)="choose(String($event.detail.checked))"
      >{{ state().label }}</ion-toggle
    >
  `,
  styleUrl: './control.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToggleControl extends UiControlDirective {
  protected readonly String = String;
}
