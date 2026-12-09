import { EnvironmentInjector, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { routes } from './app.routes';

import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';

describe('routes', () => {
  const taskCategoriesEnabled = signal(false);

  const canMatchCategories = (): boolean => {
    const route = routes[0].children?.find(({ path }) => path === 'categories');
    const guard = route?.canMatch?.[0] as () => boolean;
    return runInInjectionContext(TestBed.inject(EnvironmentInjector), guard);
  };

  beforeEach(() => {
    taskCategoriesEnabled.set(false);

    TestBed.configureTestingModule({
      providers: [{ provide: FeatureFlagsService, useValue: { taskCategoriesEnabled } }],
    });
  });

  it('should block the categories route when categories are disabled', () => {
    expect(canMatchCategories()).toBeFalse();
  });

  it('should allow the categories route when categories are enabled', () => {
    taskCategoriesEnabled.set(true);

    expect(canMatchCategories()).toBeTrue();
  });
});
