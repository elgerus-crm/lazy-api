import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { Router } from '@angular/router';

import { IonContent, NavController } from '@ionic/angular';

import { getViewCommands } from '../view/view-path';
import { MenuFacade } from './menu.facade';
import { toViewKey } from './menu.service';

/** Opens the first view of the menu. It is visible only if that is not possible. */
@Component({
  selector: 'app-start-page',
  imports: [IonContent],
  template: `
    <ion-content class="ion-padding">
      <p role="status">{{ message() }}</p>
    </ion-content>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StartPage {
  private readonly menu = inject(MenuFacade);
  private readonly router = inject(Router);
  private readonly navigation = inject(NavController);

  protected readonly message = computed(() => {
    const status = this.menu.status();
    if (status === 'error') return 'The menu cannot be loaded. Reload the page to try again.';
    return status === 'ready' && this.menu.items().length === 0
      ? 'There are no pages that you can open. Ask an administrator for help.'
      : 'Loading...';
  });

  constructor() {
    this.menu.load();
    effect(() => {
      const [first] = this.menu.items();
      if (first === undefined) return;
      this.navigation.setDirection('root', false);
      const commands = getViewCommands(toViewKey(first));
      void this.router.navigate(commands, { replaceUrl: true });
    });
  }
}
