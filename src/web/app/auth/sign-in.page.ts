import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { IonButton, IonContent, IonHeader, IonText, IonTitle, IonToolbar } from '@ionic/angular';

const FAILED = 'The sign-in did not succeed. Try again.';
const MESSAGES: Readonly<Record<string, string>> = {
  cancelled: 'The sign-in was cancelled.',
  not_allowed: 'This GitHub account may not use the application. Ask an administrator to add it.',
};

/** Starts the sign-in, and explains why the last one did not succeed. */
@Component({
  selector: 'app-sign-in-page',
  imports: [IonButton, IonContent, IonHeader, IonText, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar><ion-title>Sign in</ion-title></ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (message()) {
        <ion-text color="danger">
          <p role="alert">{{ message() }}</p>
        </ion-text>
      }
      <ion-button [href]="address()">Sign in with GitHub</ion-button>
    </ion-content>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInPage {
  readonly error = input<string>();
  readonly returnTo = input<string>();

  protected readonly message = computed(() => {
    const error = this.error();
    return error === undefined ? '' : (MESSAGES[error] ?? FAILED);
  });
  protected readonly address = computed(
    () => `/api/v1/auth/login?returnTo=${encodeURIComponent(this.returnTo() ?? '/')}`,
  );
}
