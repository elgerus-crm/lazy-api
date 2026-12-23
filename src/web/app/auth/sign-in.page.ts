import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonText,
} from '@ionic/angular';

const FAILED = 'The sign-in did not succeed. Try again.';
const MESSAGES: Readonly<Record<string, string>> = {
  cancelled: 'The sign-in was cancelled.',
  not_allowed: 'This GitHub account may not use the application. Ask an administrator to add it.',
};

/** Starts the sign-in, and explains why the last one did not succeed. */
@Component({
  selector: 'app-sign-in-page',
  imports: [
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonText,
  ],
  template: `
    <ion-content>
      <div class="sign-in-stage">
        <ion-card class="sign-in-card">
          <ion-card-header>
            <div class="brand-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                />
              </svg>
            </div>
            <ion-card-title>Sign in to lazy-api</ion-card-title>
            <ion-card-subtitle> Use your registered GitHub account to continue. </ion-card-subtitle>
          </ion-card-header>

          <ion-card-content>
            @if (message()) {
              <div class="alert-box" role="alert">
                <ion-text color="danger">{{ message() }}</ion-text>
              </div>
            }

            <ion-button class="github-button" expand="block" [href]="address()">
              <svg
                class="button-icon"
                slot="start"
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                />
              </svg>
              Sign in with GitHub
            </ion-button>

            <p class="hint">You will be redirected to GitHub to authorize this session.</p>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  `,
  styles: `
    .sign-in-stage {
      min-height: 100%;
      display: grid;
      place-items: center;
      padding: 1.5rem;
    }

    .sign-in-card {
      width: 100%;
      max-width: 26rem;
      margin: 0;
      --background: var(--app-panel);
      --color: var(--ion-text-color);
      border: 1px solid var(--app-border);
      border-radius: var(--app-radius);
      box-shadow: 0 1rem 2.5rem rgb(0 0 0 / 28%);
    }

    ion-card-header {
      padding: 1.75rem 1.5rem 0.75rem;
      text-align: center;
      align-items: center;
    }

    .brand-badge {
      display: grid;
      place-items: center;
      width: 3rem;
      height: 3rem;
      margin-bottom: 0.75rem;
      border-radius: 50%;
      background: var(--app-primary-soft);
      border: 1px solid var(--app-border);
      color: var(--ion-text-color);
    }

    ion-card-title {
      font-size: 1.25rem;
      font-weight: 650;
    }

    ion-card-subtitle {
      margin-top: 0.35rem;
      color: var(--app-muted);
      font-size: 0.925rem;
      text-transform: none;
      letter-spacing: 0;
      font-weight: 400;
    }

    ion-card-content {
      padding: 1rem 1.5rem 1.5rem;
      display: grid;
      gap: 1rem;
    }

    .alert-box {
      padding: 0.75rem 0.875rem;
      border-radius: var(--app-control-radius);
      border: 1px solid rgb(235 68 90 / 45%);
      background: rgb(235 68 90 / 12%);
      font-size: 0.9rem;
      line-height: 1.4;
    }

    .github-button {
      margin: 0;
      min-height: 2.75rem;
      --background: #24292f;
      --background-hover: #2f363d;
      --background-activated: #1b1f23;
      --color: #ffffff;
      --border-radius: var(--app-control-radius);
      border: 1px solid var(--app-border);
      border-radius: var(--app-control-radius);
    }

    .button-icon {
      margin-inline-end: 0.5rem;
    }

    .hint {
      margin: 0;
      text-align: center;
      color: var(--app-muted);
      font-size: 0.825rem;
      line-height: 1.4;
    }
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
