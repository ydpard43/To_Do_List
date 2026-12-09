import { Injectable, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import type { RemoteConfig } from 'firebase/remote-config';
import { getRemoteConfig, fetchAndActivate, getValue } from 'firebase/remote-config';

import { environment } from '@env/environment';

@Injectable({ providedIn: 'root' })
export class FeatureFlagsService {
  private readonly remoteConfig: RemoteConfig;

  readonly taskCategoriesEnabled = signal(false);

  constructor() {
    const app = initializeApp(environment.firebase);
    this.remoteConfig = getRemoteConfig(app);

    this.remoteConfig.settings.minimumFetchIntervalMillis = environment.production ? 3_600_000 : 0;

    this.remoteConfig.defaultConfig = {
      enable_task_categories: false,
    };
  }

  async load(): Promise<void> {
    try {
      await fetchAndActivate(this.remoteConfig);
    } catch (err) {
      console.warn('[RemoteConfig] usando valores por defecto', err);
    }
    this.taskCategoriesEnabled.set(getValue(this.remoteConfig, 'enable_task_categories').asBoolean());
  }
}
