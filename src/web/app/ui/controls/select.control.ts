import { ChangeDetectionStrategy, Component } from '@angular/core';

import { IonSelect, IonSelectOption } from '@ionic/angular';

import { UiControlDirective } from './ui-control.directive';

/** One of several choices. A field that is not required can also be empty. */
@Component({
  selector: 'app-select-control',
  imports: [IonSelect, IonSelectOption],
  template: `
    <ion-select
      fill="outline"
      interface="popover"
      labelPlacement="stacked"
      [label]="state().label"
      [name]="state().attributeName"
      [attr.required]="state().isRequired ? '' : null"
      [disabled]="state().isDisabled"
      [errorText]="state().message"
      [class]="classes()"
      (ionFocus)="use('focus')"
      (ionBlur)="use('blur')"
      [value]="state().value"
      (ionChange)="choose($event.detail.value)"
    >
      @if (!state().isRequired) {
        <ion-select-option value="">None</ion-select-option>
      }
      @for (choice of state().choices; track choice.id) {
        <ion-select-option [value]="choice.id">{{ choice.label }}</ion-select-option>
      }
    </ion-select>
  `,
  styleUrl: './control.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectControl extends UiControlDirective {}
