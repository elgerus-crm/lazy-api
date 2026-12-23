import { ChangeDetectionStrategy, Component } from '@angular/core';

import { IonInput } from '@ionic/angular';

import { UiControlDirective } from './ui-control.directive';

/** A date without a time, entered with the date field of the browser. */
@Component({
  selector: 'app-date-control',
  imports: [IonInput],
  template: `
    <ion-input
      fill="outline"
      type="date"
      labelPlacement="stacked"
      [label]="state().label"
      [name]="state().attributeName"
      [required]="state().isRequired"
      [disabled]="state().isDisabled"
      [errorText]="state().message"
      [class]="classes()"
      (ionFocus)="use('focus')"
      (ionBlur)="use('blur')"
      [value]="state().value"
      (ionInput)="type($event.detail.value)"
      (ionChange)="use('change')"
    />
  `,
  styleUrl: './control.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateControl extends UiControlDirective {}
