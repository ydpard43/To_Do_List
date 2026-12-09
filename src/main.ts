import { inject, provideAppInitializer } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  RouteReuseStrategy,
  provideRouter,
  withComponentInputBinding,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';

import { AppComponent } from '@app/app.component';
import { routes } from '@app/app.routes';
import { TASK_REPOSITORY } from '@app/application/ports/task.repository';
import { LocalStorageTaskRepository } from '@app/infrastructure/adapters/local-storage-task.repository';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: TASK_REPOSITORY, useClass: LocalStorageTaskRepository },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules), withComponentInputBinding()),
    provideAppInitializer(() => inject(FeatureFlagsService).load()),
  ],
});
