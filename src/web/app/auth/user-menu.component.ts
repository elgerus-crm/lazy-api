import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { IonButton, IonText } from '@ionic/angular';

import { SessionFacade } from './session.facade';

/** Name of the signed-in user and the button to sign out. */
@Component({
  selector: 'app-user-menu',
  imports: [IonButton, IonText],
  template: `
    @if (session.user(); as user) {
      <ion-text>{{ user.name }}</ion-text>
      <ion-button fill="clear" (click)="session.signOut()">
        {{ session.hasSignOutFailed() ? 'Sign out failed. Try again' : 'Sign out' }}
      </ion-button>
    }
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
    }

    /* The bar has the primary color, which a button uses for its text. */
    ion-button {
      --color: currentColor;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserMenuComponent {
  protected readonly session = inject(SessionFacade);

  constructor() {
    this.session.load();
  }
}
