import { ChangeDetectionStrategy, Component } from '@angular/core';

import { IonInput } from '@ionic/angular';

import { UiControlDirective } from './ui-control.directive';

/** One line of text, or a number. */
@Component({
  selector: 'app-text-control',
  imports: [IonInput],
  template: `
    <ion-input
      fill="outline"
      labelPlacement="stacked"
      [label]="state().label"
      [name]="state().attributeName"
      [required]="state().isRequired"
      [disabled]="state().isDisabled"
      [errorText]="state().message"
      [class]="classes()"
      (ionFocus)="use('focus')"
      (ionBlur)="use('blur')"
      [inputmode]="state().isNumber ? 'decimal' : 'text'"
      [value]="state().value"
      (ionInput)="type($event.detail.value)"
      (ionChange)="use('change')"
    />
  `,
  styleUrl: './control.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextControl extends UiControlDirective {}
