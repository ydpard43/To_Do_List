import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { CategoriesPage } from './categories.page';

import { CategoryService } from '@app/application/services/category.service';
import type { Category } from '@app/domain/models/category.model';

describe('CategoriesPage', () => {
  let component: CategoriesPage;
  let fixture: ComponentFixture<CategoriesPage>;
  let element: HTMLElement;
  let mockCategoryService: jasmine.SpyObj<CategoryService>;

  const categories = signal<Category[]>([]);

  const newerCategory: Category = { id: '2', title: 'Trabajo', createdAt: '2026-01-02T00:00:00.000Z' };
  const olderCategory: Category = { id: '1', title: 'Casa', createdAt: '2026-01-01T00:00:00.000Z' };

  const titles = (): (string | undefined)[] =>
    Array.from(element.querySelectorAll('ion-item ion-label')).map((title) => title.textContent?.trim());

  const render = (): void => {
    fixture = TestBed.createComponent(CategoriesPage);
    component = fixture.componentInstance;
    element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    categories.set([newerCategory, olderCategory]);
    mockCategoryService = jasmine.createSpyObj<CategoryService>('CategoryService', ['load'], { categories });

    await TestBed.configureTestingModule({
      imports: [CategoriesPage],
      providers: [{ provide: CategoryService, useValue: mockCategoryService }],
    }).compileComponents();
  });

  it('should create the page', () => {
    render();

    expect(component).toBeTruthy();
  });

  it('should load the categories when the page is created', () => {
    render();

    expect(mockCategoryService.load).toHaveBeenCalledTimes(1);
  });

  it('should list the categories in the service order', () => {
    render();

    expect(titles()).toEqual(['Trabajo', 'Casa']);
  });

  it('should not show the empty state when there are categories', () => {
    render();

    expect(element.querySelector('.empty-state')).toBeNull();
  });

  it('should show the empty state when there are no categories', () => {
    categories.set([]);

    render();

    expect(element.querySelector('ion-list')).toBeNull();
    expect(element.querySelector('.empty-state__message')?.textContent).toContain('Aún no tienes categorías.');
  });
});
