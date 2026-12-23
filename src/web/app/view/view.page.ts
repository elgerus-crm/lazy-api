import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';

import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { UserMenuComponent } from '../auth/user-menu.component';
import { UiViewFacade } from './ui-view.facade';
import type { IControlState } from './view.selectors';

/** Shows one entity through a view and saves it. The view decides which fields there are. */
@Component({
  selector: 'app-view-page',
  imports: [
    IonButton,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonList,
    IonText,
    IonTitle,
    IonToolbar,
    UserMenuComponent,
  ],
  templateUrl: './view.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewPage {
  readonly viewId = input.required<string>();
  readonly entityId = input.required<string>();

  protected readonly facade = inject(UiViewFacade);
  /** WHY the `ng-` classes: Ionic replaces its own classes with copies of them after each blur. */
  protected readonly invalidClasses = 'ion-invalid ion-touched ng-invalid ng-touched';
  protected readonly signInAddress = computed(() => {
    const page = `/view/${encodeURIComponent(this.viewId())}/${encodeURIComponent(this.entityId())}`;
    return `/api/v1/auth/login?returnTo=${encodeURIComponent(page)}`;
  });

  private readonly address = computed(() => ({ viewId: this.viewId(), entityId: this.entityId() }));

  constructor() {
    effect(() => {
      const address = this.address();
      untracked(() => this.facade.open(address));
    });
    inject(DestroyRef).onDestroy(() => this.facade.close(this.address()));
  }

  /** Ionic keeps pages and shows them again. Another page may have used the store meanwhile. */
  ionViewWillEnter(): void {
    this.facade.open(this.address());
  }

  protected change(item: IControlState, value: string | number | null | undefined): void {
    this.facade.change(item, String(value ?? ''));
  }
}
