import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NgTemplateOutlet } from '@angular/common';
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
import { getViewCommands, parseViewPath } from '../view/view-path';
import { MenuFacade } from './menu.facade';
import { findMenuItem, getMenuGroup, toViewKey } from './menu.service';
import type { MenuItem } from './menu.service';

interface IMenuEntry {
  id: string;
  name: string;
  commands: string[];
  isCurrent: boolean;
}

interface IMenuGroup {
  title: string;
  entries: IMenuEntry[];
}

/** The views of another data model, which the user can fold. */
interface IMenuTree {
  id: string;
  name: string;
  groups: IMenuGroup[];
  isOpen: boolean;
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
    NgTemplateOutlet,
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

  /** The entry of the page, also while one record of its list is open. */
  private readonly current = computed(() => {
    const view = parseViewPath(this.path());
    return view === undefined ? undefined : findMenuItem(this.menu.items(), view);
  });

  /** What the user opened or closed. Otherwise, only the tree of the current page is open. */
  private readonly toggled = signal<ReadonlyMap<string, boolean>>(new Map());

  protected readonly groups = computed(() =>
    this.toGroups(
      this.menu.items().filter(({ area, model }) => area === 'business' && model === undefined),
    ),
  );
  protected readonly trees = computed((): IMenuTree[] => {
    const models = new Map(
      this.menu.items().flatMap(({ model }) => (model ? [[model.id, model.name] as const] : [])),
    );
    return [...models].map(([id, name]) => {
      const groups = this.toGroups(this.menu.items().filter(({ model }) => model?.id === id));
      // WHY: some pages of the model have no entry in the menu.
      const isCurrent = this.path().startsWith(`/model/${id}/`);
      return { id, name, groups, isOpen: this.toggled().get(id) ?? isCurrent };
    });
  });
  protected readonly systemGroups = computed(() =>
    this.toGroups(this.menu.items().filter(({ area }) => area === 'system')),
  );

  constructor() {
    // Without a session, the request would only fail.
    effect(() => {
      if (this.session.user() !== null) untracked(() => this.menu.load());
    });
  }

  protected toggle({ id, isOpen }: IMenuTree): void {
    this.toggled.update((toggled) => new Map(toggled).set(id, !isOpen));
  }

  /** One group for each title, in the order in which the titles first appear. */
  private toGroups(items: readonly MenuItem[]): IMenuGroup[] {
    const groups = new Map<string, IMenuEntry[]>();
    for (const item of items) {
      const title = getMenuGroup(item);
      groups.set(title, [...(groups.get(title) ?? []), this.toEntry(item)]);
    }
    return [...groups].map(([title, entries]) => ({ title, entries }));
  }

  private toEntry(item: MenuItem): IMenuEntry {
    const { id, name } = item;
    const commands = getViewCommands(toViewKey(item));
    return { id, name, commands, isCurrent: item === this.current() };
  }
}
