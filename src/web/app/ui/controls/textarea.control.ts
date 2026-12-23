import { ChangeDetectionStrategy, Component } from '@angular/core';

import { IonTextarea } from '@ionic/angular';

import { UiControlDirective } from './ui-control.directive';

/** Several lines of text. */
@Component({
  selector: 'app-textarea-control',
  imports: [IonTextarea],
  template: `
    <ion-textarea
      fill="outline"
      labelPlacement="stacked"
      [autoGrow]="true"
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
export class TextareaControl extends UiControlDirective {}
