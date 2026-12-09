import { inject } from '@angular/core';
import type { Routes } from '@angular/router';

import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('@app/presentation/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      {
        path: 'tasks',
        loadComponent: () => import('@app/presentation/tasks/tasks.page').then((m) => m.TasksPage),
      },
      {
        path: 'categories',
        canMatch: [(): boolean => inject(FeatureFlagsService).taskCategoriesEnabled()],
        loadComponent: () => import('@app/presentation/categories/categories.page').then((m) => m.CategoriesPage),
      },
      {
        path: '',
        redirectTo: 'tasks',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'tasks',
  },
];
