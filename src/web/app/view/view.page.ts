import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { Router } from '@angular/router';

import { NavController } from '@ionic/angular';

import { UserMenuComponent } from '../auth/user-menu.component';
import { UiViewShellComponent } from '../ui/ui-view-shell.component';
import { UiViewFacade } from './ui-view.facade';
import { toViewPath } from './view-path';
import { NEW_RECORD } from './view.actions';
import type { IViewPath } from './view-path';

/** Connects a view with the address of the page and with the store. It draws nothing itself. */
@Component({
  selector: 'app-view-page',
  imports: [UiViewShellComponent, UserMenuComponent],
  template: `
    <app-ui-view-shell
      [page]="facade.page()"
      [signInAddress]="signInAddress()"
      (valueChange)="facade.change($event)"
      (used)="facade.use($event)"
      (saved)="facade.save()"
      (created)="open(newRecord)"
      (opened)="open($event)"
      (pageTurned)="facade.turnPage(viewId(), $event)"
    >
      <app-user-menu slot="end" />
    </app-ui-view-shell>
  `,
  host: { '(window:beforeunload)': 'keepChanges($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewPage {
  readonly viewId = input.required<string>();
  /** The record in the path, for views of one record. */
  readonly entityId = input<string>();
  /** The record in the query, for views with a list. */
  readonly record = input<string>();

  protected readonly facade = inject(UiViewFacade);
  protected readonly newRecord = NEW_RECORD;
  protected readonly signInAddress = computed(() => {
    const { commands, queryParams } = this.getPath(this.recordId() ?? '');
    const page = this.router.serializeUrl(this.router.createUrlTree(commands, { queryParams }));
    return `/api/v1/auth/login?returnTo=${encodeURIComponent(page)}`;
  });

  private readonly router = inject(Router);
  private readonly navigation = inject(NavController);
  private readonly recordId = computed(() => this.entityId() ?? this.record());
  /** Ionic can keep a page after the user has left it. */
  private readonly isShown = signal(true);

  constructor() {
    effect(() => {
      const viewId = this.viewId();
      const recordId = this.recordId();
      untracked(() => this.load(viewId, recordId));
    });
    effect(() => {
      const path = this.findBetterPath();
      if (path !== undefined && this.isShown()) untracked(() => this.navigate(path, true));
    });
    // The buttons for the previous and next record need the list.
    effect(() => {
      const viewId = this.viewId();
      if (this.facade.getViewType(viewId) === 'main' && this.entityId() !== undefined) {
        untracked(() => this.facade.openNeighbours(viewId));
      }
    });
    inject(DestroyRef).onDestroy(() => this.facade.close(this));
  }

  /** Another page may have used the store meanwhile. */
  ionViewWillEnter(): void {
    this.isShown.set(true);
    this.load(this.viewId(), this.recordId());
  }

  ionViewWillLeave(): void {
    this.isShown.set(false);
  }

  protected open(recordId: string): void {
    this.navigate(this.getPath(recordId), false);
  }

  protected keepChanges(event: Event): void {
    if (this.isShown() && this.facade.hasChanges()) event.preventDefault();
  }

  private load(viewId: string, recordId: string | undefined): void {
    if (this.entityId() === undefined) this.facade.openList(viewId);
    this.facade.open(this, recordId === undefined ? undefined : { viewId, entityId: recordId });
  }

  private getPath(recordId: string): IViewPath {
    const viewId = this.viewId();
    return toViewPath(viewId, this.facade.getViewType(viewId) ?? 'main', recordId);
  }

  /** The address to use instead, if this one does not show the right record in the right place. */
  private findBetterPath(): IViewPath | undefined {
    const viewId = this.viewId();
    const viewType = this.facade.getViewType(viewId);
    if (viewType === undefined) return undefined;
    const created = this.recordId() === NEW_RECORD ? this.facade.getCreatedId(viewId) : undefined;
    if (created !== undefined) return this.getPath(created);
    if (viewType === 'list') {
      const entityId = this.entityId();
      return entityId === undefined ? undefined : this.getPath(entityId);
    }
    if (this.entityId() !== undefined) return undefined;
    const first = this.record() ?? this.facade.getFirstId(viewId);
    return first === undefined ? undefined : this.getPath(first);
  }

  private navigate({ commands, queryParams }: IViewPath, replaceUrl: boolean): void {
    // WHY: otherwise Ionic keeps a page for each record that the user has seen.
    this.navigation.setDirection('root', false);
    void this.router.navigate(commands, { queryParams, replaceUrl });
  }
}
