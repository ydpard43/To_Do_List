import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import type { AlertButton } from '@ionic/angular';
import { AlertController, ModalController } from '@ionic/angular';

import { CategoriesPage } from './categories.page';

import { CategoryService } from '@app/application/services/category.service';
import { TaskService } from '@app/application/services/task.service';
import type { Category } from '@app/domain/models/category.model';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';
import { AddCategoryComponent } from '@app/presentation/categories/components/add-category/add-category.component';
import { EditCategoryComponent } from '@app/presentation/categories/components/edit-category/edit-category.component';
import { categoryColor } from '@app/presentation/shared/category-color';

describe('CategoriesPage', () => {
  let component: CategoriesPage;
  let fixture: ComponentFixture<CategoriesPage>;
  let element: HTMLElement;
  let mockCategoryService: jasmine.SpyObj<CategoryService>;
  let mockTaskService: jasmine.SpyObj<TaskService>;
  let mockModalController: jasmine.SpyObj<ModalController>;
  let mockModal: jasmine.SpyObj<HTMLIonModalElement>;
  let mockAlertController: jasmine.SpyObj<AlertController>;
  let mockAlert: jasmine.SpyObj<HTMLIonAlertElement>;

  const categories = signal<Category[]>([]);
  const addCategoryEnabled = signal(false);
  const editCategoryEnabled = signal(false);
  const deleteCategoryEnabled = signal(false);

  const newerCategory: Category = { id: '2', title: 'Trabajo', createdAt: '2026-01-02T00:00:00.000Z' };
  const olderCategory: Category = { id: '1', title: 'Casa', createdAt: '2026-01-01T00:00:00.000Z' };

  const titles = (): (string | undefined)[] =>
    Array.from(element.querySelectorAll('ion-item h2')).map((title) => title.textContent?.trim());

  const alertButton = (text: string): AlertButton | undefined => {
    const buttons = mockAlertController.create.calls.mostRecent().args[0]?.buttons as AlertButton[];
    return buttons.find((button) => button.text === text);
  };

  const render = (): void => {
    fixture = TestBed.createComponent(CategoriesPage);
    component = fixture.componentInstance;
    element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    categories.set([newerCategory, olderCategory]);
    addCategoryEnabled.set(false);
    editCategoryEnabled.set(false);
    deleteCategoryEnabled.set(false);
    mockCategoryService = jasmine.createSpyObj<CategoryService>('CategoryService', ['load', 'delete'], { categories });
    mockTaskService = jasmine.createSpyObj<TaskService>('TaskService', ['clearCategory']);
    mockModal = jasmine.createSpyObj<HTMLIonModalElement>('HTMLIonModalElement', ['present']);
    mockModal.present.and.resolveTo();
    mockModalController = jasmine.createSpyObj<ModalController>('ModalController', ['create']);
    mockModalController.create.and.resolveTo(mockModal);
    mockAlert = jasmine.createSpyObj<HTMLIonAlertElement>('HTMLIonAlertElement', ['present']);
    mockAlert.present.and.resolveTo();
    mockAlertController = jasmine.createSpyObj<AlertController>('AlertController', ['create']);
    mockAlertController.create.and.resolveTo(mockAlert);

    await TestBed.configureTestingModule({
      imports: [CategoriesPage],
      providers: [
        { provide: CategoryService, useValue: mockCategoryService },
        { provide: TaskService, useValue: mockTaskService },
        {
          provide: FeatureFlagsService,
          useValue: { addCategoryEnabled, editCategoryEnabled, deleteCategoryEnabled },
        },
        { provide: ModalController, useValue: mockModalController },
        { provide: AlertController, useValue: mockAlertController },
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

  it('should hide the edit buttons when the feature flag is disabled', () => {
    render();

    expect(element.querySelector('ion-icon[name="create-outline"]')).toBeNull();
  });

  it('should show an edit button for each category when the feature flag is enabled', () => {
    editCategoryEnabled.set(true);

    render();

    expect(element.querySelectorAll('ion-icon[name="create-outline"]').length).toBe(2);
  });

  it('should call openEditCategory when the edit button is clicked', () => {
    editCategoryEnabled.set(true);
    render();
    spyOn(component, 'openEditCategory').and.resolveTo();

    (element.querySelector('ion-item ion-button') as HTMLElement).click();

    expect(component.openEditCategory).toHaveBeenCalledOnceWith(newerCategory);
  });

  it('should create and present the edit category modal with the category', async () => {
    render();

    await component.openEditCategory(olderCategory);

    expect(mockModalController.create).toHaveBeenCalledWith({
      component: EditCategoryComponent,
      componentProps: { category: olderCategory },
      cssClass: 'edit-category-modal',
    });
    expect(mockModal.present).toHaveBeenCalled();
  });

  it('should hide the delete buttons when the feature flag is disabled', () => {
    render();

    expect(element.querySelector('ion-icon[name="trash-outline"]')).toBeNull();
  });

  it('should show a delete button for each category when the feature flag is enabled', () => {
    deleteCategoryEnabled.set(true);

    render();

    expect(element.querySelectorAll('ion-icon[name="trash-outline"]').length).toBe(2);
  });

  it('should ask for confirmation when the delete button is clicked', () => {
    deleteCategoryEnabled.set(true);
    render();
    spyOn(component, 'confirmDelete').and.resolveTo();

    (element.querySelector('ion-item ion-button') as HTMLElement).click();

    expect(component.confirmDelete).toHaveBeenCalledOnceWith(newerCategory);
    expect(mockCategoryService.delete).not.toHaveBeenCalled();
  });

  it('should present a confirmation alert with the category title', async () => {
    render();

    await component.confirmDelete(olderCategory);

    const options = mockAlertController.create.calls.mostRecent().args[0];
    expect(options?.header).toBe('¿Eliminar categoría?');
    expect(options?.message).toContain('Casa');
    expect(mockAlert.present).toHaveBeenCalled();
  });

  it('should delete the category when the deletion is confirmed', async () => {
    render();
    await component.confirmDelete(olderCategory);

    await alertButton('Eliminar')?.handler?.(undefined);

    expect(mockCategoryService.delete).toHaveBeenCalledOnceWith('1');
    expect(mockTaskService.clearCategory).toHaveBeenCalledOnceWith('1');
  });

  it('should not delete the category when the deletion is cancelled', async () => {
    render();
    await component.confirmDelete(olderCategory);

    await alertButton('Cancelar')?.handler?.(undefined);

    expect(alertButton('Cancelar')?.role).toBe('cancel');
    expect(mockCategoryService.delete).not.toHaveBeenCalled();
    expect(mockTaskService.clearCategory).not.toHaveBeenCalled();
  });

  it('should always show the search bar', () => {
    render();

    expect(element.querySelector('ion-searchbar')).not.toBeNull();
  });

  it('should update the search when the user types', () => {
    render();

    element.querySelector('ion-searchbar')?.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'casa' } }));

    expect(component.search()).toBe('casa');
  });

  it('should show only the categories that match the search', () => {
    render();

    component.setSearch('cas');
    fixture.detectChanges();

    expect(titles()).toEqual(['Casa']);
  });

  it('should show all categories again when the search is cleared', () => {
    render();
    component.setSearch('cas');

    component.setSearch(null);
    fixture.detectChanges();

    expect(titles()).toEqual(['Trabajo', 'Casa']);
  });

  it('should show a search message when no category matches', () => {
    render();

    component.setSearch('xyz');
    fixture.detectChanges();

    expect(element.querySelector('.empty-state__message')?.textContent).toContain(
      'No hay categorías que coincidan con la búsqueda.',
    );
  });

  it('should color each folder icon with the color of its category', () => {
    const expected = [newerCategory, olderCategory].map(({ id }) => {
      const sample = document.createElement('span');
      sample.style.color = categoryColor(id);
      return sample.style.color;
    });

    render();

    const colors = Array.from(element.querySelectorAll<HTMLElement>('ion-item ion-icon[name="folder-outline"]')).map(
      (icon) => icon.style.color,
    );
    expect(colors).toEqual(expected);
  });

  it('should invite to create a category when there are no categories', () => {
    categories.set([]);

    render();

    expect(element.querySelector('.empty-state__title')?.textContent).toContain('Organiza tus tareas');
  });

  it('should show the search empty state title when no category matches', () => {
    render();

    component.setSearch('xyz');
    fixture.detectChanges();

    expect(element.querySelector('.empty-state__title')?.textContent).toContain('Sin resultados');
  });

  it('should mark only the delete buttons as dangerous', () => {
    editCategoryEnabled.set(true);
    deleteCategoryEnabled.set(true);

    render();

    const icons = Array.from(element.querySelectorAll('.card-list__action--danger ion-icon')).map((icon) =>
      icon.getAttribute('name'),
    );
    expect(icons).toEqual(['trash-outline', 'trash-outline']);
  });

  it('should style the delete confirmation alert', async () => {
    render();

    await component.confirmDelete(olderCategory);

    expect(mockAlertController.create.calls.mostRecent().args[0]?.cssClass).toBe('confirm-alert');
    expect(alertButton('Cancelar')?.cssClass).toBe('confirm-alert__cancel');
    expect(alertButton('Eliminar')?.cssClass).toBe('confirm-alert__confirm');
  });
});
