import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';

import { IonButton, IonText } from '@ionic/angular';
import { catchError, EMPTY, firstValueFrom } from 'rxjs';

import { SessionService } from './session.service';

/** Name of the signed-in user and the button to sign out. */
@Component({
  selector: 'app-user-menu',
  imports: [IonButton, IonText],
  template: `
    @if (user(); as user) {
      <ion-text>{{ user.name }}</ion-text>
      <ion-button fill="clear" (click)="signOut()">
        {{ hasFailed() ? 'Sign out failed. Try again' : 'Sign out' }}
      </ion-button>
    }
  `,
  styles: ':host { display: flex; align-items: center; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserMenuComponent {
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  // Without a user the menu stays empty; the interceptor opens the sign-in page if necessary.
  protected readonly user = toSignal(this.session.getUser().pipe(catchError(() => EMPTY)));
  protected readonly hasFailed = signal(false);

  protected async signOut(): Promise<void> {
    try {
      await firstValueFrom(this.session.signOut(), { defaultValue: undefined });
      await this.router.navigate(['/sign-in']);
    } catch {
      this.hasFailed.set(true);
    }
  }
}
