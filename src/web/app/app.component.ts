import { ChangeDetectionStrategy, Component } from '@angular/core';

import { IonApp, IonRouterOutlet } from '@ionic/angular';

/** Root of the application: only the frame in which Ionic shows the pages. */
@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  template: '<ion-app><ion-router-outlet /></ion-app>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
