import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { IonToggle } from '@ionic/angular';

import { LayoutFacade } from '../layout/layout.facade';
import { SessionFacade } from './session.facade';

/** At most two letters that stand for a name: of the first and last word, or of the only one. */
export function toInitials(name: string): string {
  const words = name.split(/\s+/).filter((word) => word !== '');
  const [first = ''] = words;
  const last = words.length > 1 ? words.at(-1) : undefined;
  const letters = last === undefined ? [...first].slice(0, 2) : [[...first][0], [...last][0]];
  return letters.join('').toUpperCase();
}

/** Name of the signed-in user, which opens a panel with the layout switch and the button to sign out. */
@Component({
  selector: 'app-user-menu',
  imports: [IonToggle],
  template: `
    @if (session.user(); as user) {
      <button
        #toggleButton
        type="button"
        class="toggle"
        aria-controls="user-panel"
        [attr.aria-label]="'User menu of ' + user.name"
        [attr.aria-expanded]="isOpen()"
        (click)="isOpen.set(!isOpen())"
      >
        <span class="name">{{ user.name }}</span>
        <span class="initials" aria-hidden="true">{{ initials() }}</span>
      </button>
      @if (isOpen()) {
        <div class="panel" id="user-panel">
          <p>{{ user.name }}</p>
          <ion-toggle
            justify="space-between"
            [checked]="layout.isCompact()"
            (ionChange)="layout.setCompact($event.detail.checked)"
            >Compact layout</ion-toggle
          >
          <button type="button" class="sign-out" (click)="session.signOut()">
            {{ session.hasSignOutFailed() ? 'Sign out failed. Try again' : 'Sign out' }}
          </button>
        </div>
      }
    }
  `,
  styles: `
    :host {
      position: relative;
    }

    button {
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      cursor: pointer;
    }

    button:focus-visible {
      outline: 2px solid var(--ion-color-primary);
      outline-offset: 2px;
    }

    .toggle {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      max-width: 18rem;
      padding: 0.25rem;
      border-radius: 2rem;
    }

    .name {
      overflow: hidden;
      font-size: 0.9375rem;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .initials {
      display: grid;
      flex: none;
      place-items: center;
      width: 2.125rem;
      height: 2.125rem;
      border-radius: 50%;
      background: var(--app-primary-soft);
      color: var(--app-on-soft);
      font-size: 0.8125rem;
      font-weight: 600;
    }

    .panel {
      position: absolute;
      top: calc(100% + 0.375rem);
      right: 0;
      width: 14rem;
      padding: 0.5rem;
      border: 1px solid var(--app-border);
      border-radius: var(--app-radius);
      background: var(--app-panel-raised);
      box-shadow: 0 0.75rem 2rem rgb(0 0 0 / 40%);
    }

    .panel p {
      margin: 0;
      padding: 0.5rem 0.625rem;
      color: var(--app-muted);
      overflow-wrap: anywhere;
    }

    ion-toggle {
      width: auto;
      padding: 0.375rem 0.625rem;
    }

    .sign-out {
      width: 100%;
      padding: 0.625rem;
      border-radius: var(--app-control-radius);
      text-align: start;
    }

    .sign-out:hover {
      background: var(--app-panel);
    }

    @media (max-width: 768px) {
      .name {
        display: none;
      }
    }
  `,
  host: { '(document:click)': 'closeOutside($event)', '(keydown.escape)': 'close()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserMenuComponent {
  protected readonly session = inject(SessionFacade);
  protected readonly layout = inject(LayoutFacade);
  protected readonly isOpen = signal(false);
  protected readonly initials = computed(() => toInitials(this.session.user()?.name ?? ''));

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly toggleButton = viewChild<ElementRef<HTMLElement>>('toggleButton');

  protected closeOutside({ target }: Event): void {
    if (!this.element.nativeElement.contains(target as Node)) this.isOpen.set(false);
  }

  protected close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    // The panel, which may have had the focus, is gone.
    this.toggleButton()?.nativeElement.focus();
  }
}
