import { computed, inject, Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { ViewActions } from './view.actions';
import { isSameAddress } from './view.reducer';
import {
  selectAddress,
  selectChangedEntity,
  selectControls,
  selectFailure,
  selectFormMessage,
  selectStatus,
  selectView,
} from './view.selectors';
import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { IViewAddress } from './view.actions';
import type { IControlState } from './view.selectors';

/** The open view for pages, which do not use the store themselves. */
@Injectable({ providedIn: 'root' })
export class UiViewFacade {
  private readonly store = inject(Store);
  private readonly address = this.store.selectSignal(selectAddress);
  private readonly failure = this.store.selectSignal(selectFailure);
  private readonly changedEntity = this.store.selectSignal(selectChangedEntity);

  readonly view = this.store.selectSignal(selectView);
  readonly controls = this.store.selectSignal(selectControls);
  readonly status = this.store.selectSignal(selectStatus);
  readonly message = this.store.selectSignal(selectFormMessage);
  readonly isSignedOut = computed(() => this.failure()?.isSignedOut === true);
  readonly isSaving = computed(() => this.status() === 'saving');

  /** Loads the entity, unless it is open already. */
  open(address: IViewAddress): void {
    if (!isSameAddress(this.address(), address)) {
      this.store.dispatch(ViewActions.opened({ address }));
    }
  }

  change(item: IControlState, value: string): void {
    const attribute = item.control.attributeName;
    this.store.dispatch(ViewActions.valueChanged({ attribute, value }));
    this.use(item, 'keyChange');
  }

  /** Reports what the user did with a control. Its rules run if there are any for this event. */
  use({ viewItemId, control }: IControlState, event: UiEventType): void {
    const { id: controlId, attributeName } = control;
    this.store.dispatch(
      ViewActions.controlUsed({ action: { viewItemId, controlId, attributeName, event } }),
    );
  }

  save(): void {
    if (this.changedEntity() === undefined || this.isSaving()) return;
    this.store.dispatch(ViewActions.saveRequested());
  }

  close(address: IViewAddress): void {
    this.store.dispatch(ViewActions.closed({ address }));
  }
}
