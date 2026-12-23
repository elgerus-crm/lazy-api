import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { IonApp, IonMenu, IonMenuButton, IonRouterOutlet, IonSplitPane } from '@ionic/angular';

import { UserMenuComponent } from './auth/user-menu.component';
import { MenuComponent } from './menu/menu.component';
import { MenuFacade } from './menu/menu.facade';

/** Root of the application: the top bar, the menu, and the frame in which Ionic shows the pages. */
@Component({
  selector: 'app-root',
  imports: [
    IonApp,
    IonMenu,
    IonMenuButton,
    IonRouterOutlet,
    IonSplitPane,
    MenuComponent,
    UserMenuComponent,
  ],
  template: `
    <ion-app>
      <header>
        <ion-menu-button aria-label="Open the menu" />
        <span class="brand"><span class="mark" aria-hidden="true"></span>lazy-api</span>
        <app-user-menu />
      </header>
      <div class="body">
        <ion-split-pane contentId="main" when="lg" [disabled]="isEmpty()">
          <ion-menu contentId="main" [disabled]="isEmpty()">
            <app-menu />
          </ion-menu>
          <ion-router-outlet id="main" />
        </ion-split-pane>
      </div>
    </ion-app>
  `,
  styles: `
    header {
      display: flex;
      flex: none;
      align-items: center;
      gap: 0.25rem;
      box-sizing: border-box;
      min-height: 3.25rem;
      padding: env(safe-area-inset-top) 1rem 0;
      background: var(--app-header);
      border-bottom: 1px solid var(--app-border);
      color: var(--ion-text-color);
      /* The panel of the user lies over the page. */
      z-index: 20;
    }

    ion-menu-button {
      --color: var(--ion-text-color);
      margin-inline-start: -0.5rem;
    }

    .brand {
      display: flex;
      flex: 1;
      align-items: center;
      gap: 0.625rem;
      font-weight: 650;
    }

    .mark {
      width: 1.375rem;
      height: 1.375rem;
      border-radius: 0.375rem;
      background: var(--ion-color-primary);
      box-shadow: inset 0.4375rem 0 0 rgb(255 255 255 / 45%);
    }

    /* Ionic places the split pane over everything that is around it. */
    .body {
      position: relative;
      flex: 1;
      min-height: 0;
    }

    /* Ionic moves the focus to the whole menu when it opens. */
    ion-menu:focus {
      outline: none;
    }

    ion-split-pane {
      --side-max-width: 16rem;
      --border: 1px solid var(--app-border);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly menu = inject(MenuFacade);
  /** For example, on the sign-in page. */
  protected readonly isEmpty = computed(() => this.menu.items().length === 0);
}
