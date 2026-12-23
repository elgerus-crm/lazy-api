import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';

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
import { catchError, EMPTY, firstValueFrom, switchMap } from 'rxjs';
import type { Observable } from 'rxjs';

import { isSignedOut } from '../auth/sign-in.interceptor';
import { UserMenuComponent } from '../auth/user-menu.component';
import { ViewApiService } from './view-api.service';
import { getEntity, getValues, getVisibleControls, withChanges } from './view-values';
import type { View } from './view-api.service';
import type { ViewValues } from './view-values';

type Status = 'loading' | 'ready' | 'saving' | 'saved' | 'error';

function toMessage(error: unknown): string {
  if (isSignedOut(error)) return 'Your session has ended.';
  if (error instanceof HttpErrorResponse) {
    const body = error.error as { message?: unknown } | null;
    if (typeof body?.message === 'string') return body.message;
  }
  return 'The server cannot be reached. Try again later.';
}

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

  protected readonly view = signal<View | null>(null);
  protected readonly values = signal<ViewValues>({});
  protected readonly status = signal<Status>('loading');
  protected readonly errorMessage = signal('');
  protected readonly isSignedOut = signal(false);
  protected readonly signInAddress = computed(() => {
    const page = `/view/${encodeURIComponent(this.viewId())}/${encodeURIComponent(this.entityId())}`;
    return `/api/v1/auth/login?returnTo=${encodeURIComponent(page)}`;
  });
  protected readonly controls = computed(() => {
    const view = this.view();
    return view === null ? [] : getVisibleControls(view);
  });

  private readonly api = inject(ViewApiService);
  private readonly address = computed(() => ({ viewId: this.viewId(), entityId: this.entityId() }));

  constructor() {
    toObservable(this.address)
      .pipe(
        // Opening another view cancels the previous request.
        switchMap(({ viewId, entityId }) => this.load(viewId, entityId)),
        takeUntilDestroyed(),
      )
      .subscribe((view) => this.show(view, 'ready'));
  }

  protected change(attributeName: string, value: string | number | null | undefined): void {
    this.values.update((values) => ({ ...values, [attributeName]: String(value ?? '') }));
    if (this.status() === 'saved') this.status.set('ready');
  }

  protected async save(): Promise<void> {
    const view = this.view();
    const entity = view === null ? undefined : getEntity(view);
    if (entity === undefined || this.status() === 'saving') return;

    this.status.set('saving');
    try {
      const changed = withChanges(entity, this.values());
      this.show(await firstValueFrom(this.api.save(this.viewId(), changed)), 'saved');
    } catch (error) {
      this.fail(error);
    }
  }

  private load(viewId: string, entityId: string): Observable<View> {
    this.view.set(null);
    this.status.set('loading');
    return this.api.load(viewId, entityId).pipe(
      catchError((error: unknown) => {
        this.fail(error);
        return EMPTY;
      }),
    );
  }

  private show(view: View, status: Status): void {
    this.view.set(view);
    this.values.set(getValues(view));
    this.status.set(status);
  }

  private fail(error: unknown): void {
    this.errorMessage.set(toMessage(error));
    this.isSignedOut.set(isSignedOut(error));
    this.status.set('error');
  }
}
