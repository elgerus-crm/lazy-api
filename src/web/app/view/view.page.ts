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

import { SessionFacade } from '../auth/session.facade';
import { MenuFacade } from '../menu/menu.facade';
import { findMenuItem, getMenuGroup, toViewKey } from '../menu/menu.service';
import { UiViewShellComponent } from '../ui/ui-view-shell.component';
import { UiViewFacade } from './ui-view.facade';
import { getViewCommands, toViewPath } from './view-path';
import { NEW_RECORD } from './view.actions';
import type { IOtherRecord, IPagePath } from '../ui/ui.types';
import type { IViewAddress } from './view.actions';
import type { IViewKey, ViewArea } from './view-key';
import type { IViewPath } from './view-path';

/** Connects a view with the address of the page and with the store. It draws nothing itself. */
@Component({
  selector: 'app-view-page',
  imports: [UiViewShellComponent],
  template: `
    <app-ui-view-shell
      [page]="facade.page()"
      [path]="path()"
      [signInAddress]="signInAddress()"
      (valueChange)="facade.change($event)"
      (used)="facade.use($event)"
      (choicesSearched)="facade.searchChoices($event)"
      (saved)="facade.save()"
      (deleted)="delete()"
      (created)="open(newRecord)"
      (opened)="open($event)"
      (otherOpened)="openOther($event)"
      (rowSelected)="facade.select(view(), $event)"
      (pageTurned)="facade.turnPage(view(), $event)"
      (criteriaChange)="facade.search(view(), $event)"
      (linkChange)="facade.changeLinks($event)"
      (listOpened)="openList()"
    />
  `,
  host: { '(window:beforeunload)': 'keepChanges($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewPage {
  readonly viewId = input.required<string>();
  /** Comes from the route. */
  readonly area = input<ViewArea>('business');
  /** The record in the path, for views of one record. */
  readonly entityId = input<string>();
  /** The record in the query, for views with a list. */
  readonly record = input<string>();

  /** The record to which a new one belongs, from the query. */
  readonly parentField = input<string>();
  readonly parentId = input<string>();

  protected readonly facade = inject(UiViewFacade);
  private readonly menu = inject(MenuFacade);
  protected readonly newRecord = NEW_RECORD;
  protected readonly view = computed((): IViewKey => ({
    area: this.area(),
    viewId: this.viewId(),
  }));
  protected readonly signInAddress = computed(() => {
    const { commands, queryParams } = this.getPath(this.recordId() ?? '');
    const page = this.router.serializeUrl(this.router.createUrlTree(commands, { queryParams }));
    return `/api/v1/auth/login?returnTo=${encodeURIComponent(page)}`;
  });

  private readonly menuItem = computed(() => findMenuItem(this.menu.items(), this.view()));
  /** Where the page is. A page that the menu does not know has only the name of its view. */
  protected readonly path = computed((): IPagePath => {
    const item = this.menuItem();
    const { record, title } = this.facade.page();
    if (item === undefined) return { parents: record === undefined ? [] : [title] };
    const parents = [item.model?.name ?? '', getMenuGroup(item)].filter((name) => name !== '');
    if (item.id === this.viewId()) return { parents };
    const [address = ''] = getViewCommands(toViewKey(item));
    return { parents, list: { name: item.name, address: `${address}/${item.id}` } };
  });

  private readonly router = inject(Router);
  private readonly navigation = inject(NavController);
  private readonly recordId = computed(() => this.entityId() ?? this.record());
  /** Ionic can keep a page after the user has left it. */
  private readonly isShown = signal(true);

  constructor() {
    inject(SessionFacade).load();
    effect(() => {
      const view = this.view();
      const recordId = this.recordId();
      // Another parent means another new record.
      this.parentId();
      untracked(() => this.load(view, recordId));
    });
    effect(() => {
      const path = this.findBetterPath();
      if (path !== undefined && this.isShown()) untracked(() => this.navigate(path, true));
    });
    inject(DestroyRef).onDestroy(() => this.facade.close(this));
  }

  /** Another page may have used the store meanwhile. */
  ionViewWillEnter(): void {
    this.isShown.set(true);
    this.load(this.view(), this.recordId());
  }

  ionViewWillLeave(): void {
    this.isShown.set(false);
  }

  protected open(recordId: string): void {
    this.navigate(this.getPath(recordId), false);
  }

  /** The other view is in the same area; the server checks this. */
  protected openOther({ viewId, recordId, parent }: IOtherRecord): void {
    const { commands } = toViewPath({ area: this.area(), viewId }, 'main', recordId);
    const queryParams =
      parent === undefined ? {} : { parentField: parent.field, parentId: parent.id };
    this.navigate({ commands, queryParams }, false);
  }

  protected openList(): void {
    this.navigate(this.getListPath(), false);
  }

  protected delete(): void {
    const name = this.facade.page().record?.name ?? '';
    if (window.confirm(`Delete ${name || 'this record'}? You cannot undo this.`)) {
      this.facade.delete();
    }
  }

  protected keepChanges(event: Event): void {
    if (this.isShown() && this.facade.hasChanges()) event.preventDefault();
  }

  private load(view: IViewKey, recordId: string | undefined): void {
    if (this.entityId() === undefined) this.facade.openList(view);
    if (recordId === undefined) this.facade.open(this);
    else this.facade.open(this, this.getAddress(view, recordId), this.getList());
  }

  private getAddress(view: IViewKey, entityId: string): IViewAddress {
    const field = this.parentField();
    const id = this.parentId();
    return entityId !== NEW_RECORD || field === undefined || id === undefined
      ? { ...view, entityId }
      : { ...view, entityId, parent: { field, id } };
  }

  private getPath(recordId: string): IViewPath {
    return toViewPath(this.view(), this.facade.getViewType(this.viewId()) ?? 'main', recordId);
  }

  /** The list to which the records of this page belong, or this view itself. */
  private getList(): IViewKey {
    const item = this.menuItem();
    return item === undefined ? this.view() : toViewKey(item);
  }

  private getListPath(): IViewPath {
    return { commands: getViewCommands(this.getList()), queryParams: {} };
  }

  /** The address to use instead, if this one does not show the right record in the right place. */
  private findBetterPath(): IViewPath | undefined {
    const recordId = this.recordId();
    if (recordId !== undefined && this.facade.isDeleted(this.getAddress(this.view(), recordId))) {
      return this.getListPath();
    }
    const viewId = this.viewId();
    const viewType = this.facade.getViewType(viewId);
    if (viewType === undefined) return undefined;
    const created =
      this.recordId() === NEW_RECORD ? this.facade.getCreatedId(this.view()) : undefined;
    if (created !== undefined) return this.getPath(created);
    if (viewType === 'list') {
      const entityId = this.entityId();
      if (entityId !== undefined) return this.getPath(entityId);
      // The form of the selected record is on this page.
      const selected = this.record() ?? this.facade.getSelectedId(this.view());
      return selected === undefined || selected === this.record()
        ? undefined
        : this.getPath(selected);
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
