import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { IonApp, IonMenu, IonRouterOutlet, IonSplitPane } from '@ionic/angular';

import { MenuComponent } from './menu/menu.component';
import { MenuFacade } from './menu/menu.facade';

/** Root of the application: the menu, and the frame in which Ionic shows the pages. */
@Component({
  selector: 'app-root',
  imports: [IonApp, IonMenu, IonRouterOutlet, IonSplitPane, MenuComponent],
  template: `
    <ion-app>
      <ion-split-pane contentId="main" when="lg" [disabled]="isEmpty()">
        <ion-menu contentId="main" [disabled]="isEmpty()">
          <app-menu />
        </ion-menu>
        <ion-router-outlet id="main" />
      </ion-split-pane>
    </ion-app>
  `,
  styles: `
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
