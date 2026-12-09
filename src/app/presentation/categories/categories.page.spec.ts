import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';

import { CategoriesPage } from './categories.page';

import { CategoryService } from '@app/application/services/category.service';
import type { Category } from '@app/domain/models/category.model';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';
import { AddCategoryComponent } from '@app/presentation/categories/components/add-category/add-category.component';

describe('CategoriesPage', () => {
  let component: CategoriesPage;
  let fixture: ComponentFixture<CategoriesPage>;
  let element: HTMLElement;
  let mockCategoryService: jasmine.SpyObj<CategoryService>;
  let mockModalController: jasmine.SpyObj<ModalController>;
  let mockModal: jasmine.SpyObj<HTMLIonModalElement>;

  const categories = signal<Category[]>([]);
  const addCategoryEnabled = signal(false);

  const newerCategory: Category = { id: '2', title: 'Trabajo', createdAt: '2026-01-02T00:00:00.000Z' };
  const olderCategory: Category = { id: '1', title: 'Casa', createdAt: '2026-01-01T00:00:00.000Z' };

  const titles = (): (string | undefined)[] =>
    Array.from(element.querySelectorAll('ion-item h2')).map((title) => title.textContent?.trim());

  const render = (): void => {
    fixture = TestBed.createComponent(CategoriesPage);
    component = fixture.componentInstance;
    element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    categories.set([newerCategory, olderCategory]);
    addCategoryEnabled.set(false);
    mockCategoryService = jasmine.createSpyObj<CategoryService>('CategoryService', ['load'], { categories });
    mockModal = jasmine.createSpyObj<HTMLIonModalElement>('HTMLIonModalElement', ['present']);
    mockModal.present.and.resolveTo();
    mockModalController = jasmine.createSpyObj<ModalController>('ModalController', ['create']);
    mockModalController.create.and.resolveTo(mockModal);

    await TestBed.configureTestingModule({
      imports: [CategoriesPage],
      providers: [
        { provide: CategoryService, useValue: mockCategoryService },
        { provide: FeatureFlagsService, useValue: { addCategoryEnabled } },
        { provide: ModalController, useValue: mockModalController },
      ],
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

  it('should hide the add category button when the feature flag is disabled', () => {
    render();

    expect(element.querySelector('ion-fab-button')).toBeNull();
  });

  it('should show the add category button when the feature flag is enabled', () => {
    addCategoryEnabled.set(true);

    render();

    expect(element.querySelector('ion-fab-button')).not.toBeNull();
  });

  it('should call openAddCategory when the add button is clicked', () => {
    addCategoryEnabled.set(true);
    render();
    spyOn(component, 'openAddCategory').and.resolveTo();

    (element.querySelector('ion-fab-button') as HTMLElement).click();

    expect(component.openAddCategory).toHaveBeenCalled();
  });

  it('should create and present the add category modal', async () => {
    render();

    await component.openAddCategory();

    expect(mockModalController.create).toHaveBeenCalledWith({
      component: AddCategoryComponent,
      cssClass: 'add-category-modal',
    });
    expect(mockModal.present).toHaveBeenCalled();
  });
});
