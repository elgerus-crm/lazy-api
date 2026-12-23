import { ChangeDetectionStrategy, Component } from '@angular/core';

import { IonCheckbox } from '@ionic/angular';

import { UiControlDirective } from './ui-control.directive';

/** A yes or no as a box to tick. */
@Component({
  selector: 'app-checkbox-control',
  imports: [IonCheckbox],
  template: `
    <ion-checkbox
      [name]="state().attributeName"
      [attr.required]="state().isRequired ? '' : null"
      [disabled]="state().isDisabled"
      [errorText]="state().message"
      [class]="classes()"
      (ionFocus)="use('focus')"
      (ionBlur)="use('blur')"
      [checked]="state().value === 'true'"
      (ionChange)="choose(String($event.detail.checked))"
      >{{ state().label }}</ion-checkbox
    >
  `,
  styleUrl: './control.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxControl extends UiControlDirective {
  protected readonly String = String;
}
