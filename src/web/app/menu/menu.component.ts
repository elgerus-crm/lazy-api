import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';

import {
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenuToggle,
  IonRouterLink,
} from '@ionic/angular';

import { SessionFacade } from '../auth/session.facade';
import { getViewCommands } from '../view/view-path';
import { MenuFacade } from './menu.facade';
import type { MenuItem } from './menu.service';

interface IMenuEntry {
  id: string;
  name: string;
  commands: string[];
  isCurrent: boolean;
}

/** Links to all views that the user can open. */
@Component({
  selector: 'app-menu',
  imports: [
    IonContent,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonMenuToggle,
    IonRouterLink,
    RouterLink,
  ],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuComponent {
  private readonly router = inject(Router);
  private readonly menu = inject(MenuFacade);
  private readonly session = inject(SessionFacade);
  private readonly path = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(({ urlAfterRedirects }) => urlAfterRedirects.split(/[?#]/)[0] ?? ''),
    ),
    { initialValue: '' },
  );

  protected readonly groups = computed(() =>
    [
      { title: '', entries: this.toEntries('business') },
      { title: 'Administration', entries: this.toEntries('system') },
    ].filter(({ entries }) => entries.length > 0),
  );

  constructor() {
    // Without a session, the request would only fail.
    effect(() => {
      if (this.session.user() !== null) untracked(() => this.menu.load());
    });
  }

  private toEntries(area: MenuItem['area']): IMenuEntry[] {
    return this.menu
      .items()
      .filter((item) => item.area === area)
      .map(({ id, name }) => {
        const commands = getViewCommands({ area, viewId: id });
        const address = this.router.serializeUrl(this.router.createUrlTree(commands));
        const path = this.path();
        const isCurrent = path === address || path.startsWith(`${address}/`);
        return { id, name, commands, isCurrent };
      });
  }
}
