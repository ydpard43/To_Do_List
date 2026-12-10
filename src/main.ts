import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { LOCALE_ID, inject, provideAppInitializer } from '@angular/core';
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
import { CATEGORY_REPOSITORY } from '@app/application/ports/category.repository';
import { TASK_REPOSITORY } from '@app/application/ports/task.repository';
import { LocalStorageCategoryRepository } from '@app/infrastructure/adapters/local-storage-category.repository';
import { LocalStorageTaskRepository } from '@app/infrastructure/adapters/local-storage-task.repository';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';

registerLocaleData(localeEs);

bootstrapApplication(AppComponent, {
  providers: [
    { provide: LOCALE_ID, useValue: 'es' },
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: TASK_REPOSITORY, useClass: LocalStorageTaskRepository },
    { provide: CATEGORY_REPOSITORY, useClass: LocalStorageCategoryRepository },
    provideIonicAngular({ mode: 'md' }),
    provideRouter(routes, withPreloading(PreloadAllModules), withComponentInputBinding()),
    provideAppInitializer(() => inject(FeatureFlagsService).load()),
  ],
});
