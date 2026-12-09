import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TabsPage } from './tabs.page';

import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';

describe('TabsPage', () => {
  let fixture: ComponentFixture<TabsPage>;
  let element: HTMLElement;

  const taskCategoriesEnabled = signal(false);

  const render = (): void => {
    fixture = TestBed.createComponent(TabsPage);
    element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    taskCategoriesEnabled.set(false);

    await TestBed.configureTestingModule({
      imports: [TabsPage],
      providers: [provideRouter([]), { provide: FeatureFlagsService, useValue: { taskCategoriesEnabled } }],
    }).compileComponents();
  });

  it('should create the page', () => {
    render();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should hide the tab bar when categories are disabled', () => {
    render();

    expect(element.querySelector('ion-tab-bar')).toBeNull();
  });

  it('should show the tasks and categories tabs when categories are enabled', () => {
    taskCategoriesEnabled.set(true);

    render();

    const tabs = Array.from(element.querySelectorAll('ion-tab-button')).map((tab) => tab.getAttribute('tab'));
    expect(tabs).toEqual(['tasks', 'categories']);
  });
});
