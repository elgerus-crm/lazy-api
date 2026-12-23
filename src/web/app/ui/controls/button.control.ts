import { ChangeDetectionStrategy, Component } from '@angular/core';

import { IonButton, IonText } from '@ionic/angular';

import { UiControlDirective } from './ui-control.directive';

/** Runs the rules that the event table lists for a click. */
@Component({
  selector: 'app-button-control',
  imports: [IonButton, IonText],
  template: `
    <ion-button
      type="button"
      [disabled]="state().isDisabled"
      (ionFocus)="use('focus')"
      (ionBlur)="use('blur')"
      >{{ state().label }}</ion-button
    >
    @if (state().message) {
      <ion-text color="danger">
        <span role="alert">{{ state().message }}</span>
      </ion-text>
    }
  `,
  styleUrl: './control.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonControl extends UiControlDirective {}
