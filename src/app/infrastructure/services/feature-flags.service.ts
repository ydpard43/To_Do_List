import { Injectable, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import type { RemoteConfig } from 'firebase/remote-config';
import { activate, getRemoteConfig, fetchAndActivate, getValue, onConfigUpdate } from 'firebase/remote-config';

import { environment } from '@env/environment';

@Injectable({ providedIn: 'root' })
export class FeatureFlagsService {
  private readonly remoteConfig: RemoteConfig;

  readonly taskCategoriesEnabled = signal(false);
  readonly addTaskEnabled = signal(false);
  readonly completeTaskEnabled = signal(false);
  readonly deleteTaskEnabled = signal(false);
  readonly editTaskEnabled = signal(false);
  readonly addCategoryEnabled = signal(false);
  readonly editCategoryEnabled = signal(false);
  readonly deleteCategoryEnabled = signal(false);

  constructor() {
    const app = initializeApp(environment.firebase);
    this.remoteConfig = getRemoteConfig(app);

    this.remoteConfig.settings.minimumFetchIntervalMillis = environment.production ? 3_600_000 : 0;

    this.remoteConfig.defaultConfig = {
      enable_task_categories: false,
      enable_add_task: false,
      enable_complete_task: false,
      enable_delete_task: false,
      enable_edit_task: false,
      enable_add_category: false,
      enable_edit_category: false,
      enable_delete_category: false,
    };
  }

  async load(): Promise<void> {
    try {
      await fetchAndActivate(this.remoteConfig);
    } catch (err) {
      console.warn('[RemoteConfig] usando valores por defecto', err);
    }
    this.applyFlags();
    this.listenForUpdates();
  }

  private listenForUpdates(): void {
    onConfigUpdate(this.remoteConfig, {
      next: async () => {
        await activate(this.remoteConfig);
        this.applyFlags();
      },
      error: (err) => console.warn('[RemoteConfig] sin actualizaciones en tiempo real', err),
      complete: () => undefined,
    });
  }

  private applyFlags(): void {
    this.taskCategoriesEnabled.set(getValue(this.remoteConfig, 'enable_task_categories').asBoolean());
    this.addTaskEnabled.set(getValue(this.remoteConfig, 'enable_add_task').asBoolean());
    this.completeTaskEnabled.set(getValue(this.remoteConfig, 'enable_complete_task').asBoolean());
    this.deleteTaskEnabled.set(getValue(this.remoteConfig, 'enable_delete_task').asBoolean());
    this.editTaskEnabled.set(getValue(this.remoteConfig, 'enable_edit_task').asBoolean());
    this.addCategoryEnabled.set(getValue(this.remoteConfig, 'enable_add_category').asBoolean());
    this.editCategoryEnabled.set(getValue(this.remoteConfig, 'enable_edit_category').asBoolean());
    this.deleteCategoryEnabled.set(getValue(this.remoteConfig, 'enable_delete_category').asBoolean());
  }
}
