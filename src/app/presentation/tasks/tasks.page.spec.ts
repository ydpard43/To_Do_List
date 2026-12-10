import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import type { AlertButton } from '@ionic/angular';
import { AlertController, ModalController } from '@ionic/angular';

import { TasksPage } from './tasks.page';

import { CategoryService } from '@app/application/services/category.service';
import { TaskService } from '@app/application/services/task.service';
import type { Category } from '@app/domain/models/category.model';
import { TaskStatus } from '@app/domain/models/task-status.enum';
import type { Task } from '@app/domain/models/task.model';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';
import { categoryColor } from '@app/presentation/shared/category-color';
import { AddTaskComponent } from '@app/presentation/tasks/components/add-task/add-task.component';
import { EditTaskComponent } from '@app/presentation/tasks/components/edit-task/edit-task.component';

describe('TasksPage', () => {
  let component: TasksPage;
  let fixture: ComponentFixture<TasksPage>;
  let element: HTMLElement;
  let mockTaskService: jasmine.SpyObj<TaskService>;
  let mockCategoryService: jasmine.SpyObj<CategoryService>;
  let mockModalController: jasmine.SpyObj<ModalController>;
  let mockModal: jasmine.SpyObj<HTMLIonModalElement>;
  let mockAlertController: jasmine.SpyObj<AlertController>;
  let mockAlert: jasmine.SpyObj<HTMLIonAlertElement>;

  const tasks = signal<Task[]>([]);
  const categories = signal<Category[]>([]);
  const taskCategoriesEnabled = signal(false);
  const addTaskEnabled = signal(false);
  const completeTaskEnabled = signal(false);
  const deleteTaskEnabled = signal(false);
  const editTaskEnabled = signal(false);

  const pendingTask: Task = {
    id: '1',
    title: 'Pending task',
    status: TaskStatus.Pending,
    createdAt: '2026-01-01T00:00:00.000Z',
    categoryId: 'c1',
  };
  const workCategory: Category = { id: 'c1', title: 'Trabajo', createdAt: '2026-01-01T00:00:00.000Z' };
  const completedTask: Task = {
    id: '2',
    title: 'Done task',
    status: TaskStatus.Completed,
    createdAt: '2026-01-02T00:00:00.000Z',
  };

  const titles = (selector = '.task-list__title'): (string | undefined)[] =>
    Array.from(element.querySelectorAll(selector)).map((title) => title.textContent?.trim());

  const alertButton = (text: string): AlertButton | undefined => {
    const buttons = mockAlertController.create.calls.mostRecent().args[0]?.buttons as AlertButton[];
    return buttons.find((button) => button.text === text);
  };

  const render = (): void => {
    fixture = TestBed.createComponent(TasksPage);
    component = fixture.componentInstance;
    element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    tasks.set([completedTask, pendingTask]);
    categories.set([workCategory]);
    taskCategoriesEnabled.set(false);
    addTaskEnabled.set(false);
    completeTaskEnabled.set(false);
    deleteTaskEnabled.set(false);
    editTaskEnabled.set(false);
    mockTaskService = jasmine.createSpyObj<TaskService>('TaskService', ['load', 'toggleCompletion', 'delete'], {
      tasks,
    });
    mockCategoryService = jasmine.createSpyObj<CategoryService>('CategoryService', ['load'], { categories });
    mockModal = jasmine.createSpyObj<HTMLIonModalElement>('HTMLIonModalElement', ['present']);
    mockModal.present.and.resolveTo();
    mockModalController = jasmine.createSpyObj<ModalController>('ModalController', ['create']);
    mockModalController.create.and.resolveTo(mockModal);
    mockAlert = jasmine.createSpyObj<HTMLIonAlertElement>('HTMLIonAlertElement', ['present']);
    mockAlert.present.and.resolveTo();
    mockAlertController = jasmine.createSpyObj<AlertController>('AlertController', ['create']);
    mockAlertController.create.and.resolveTo(mockAlert);

    await TestBed.configureTestingModule({
      imports: [TasksPage],
      providers: [
        { provide: TaskService, useValue: mockTaskService },
        { provide: CategoryService, useValue: mockCategoryService },
        {
          provide: FeatureFlagsService,
          useValue: {
            taskCategoriesEnabled,
            addTaskEnabled,
            completeTaskEnabled,
            deleteTaskEnabled,
            editTaskEnabled,
          },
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

  it('should load the tasks when the page is created', () => {
    render();

    expect(mockTaskService.load).toHaveBeenCalledTimes(1);
  });

  it('should list all tasks by default', () => {
    render();

    expect(component.filter()).toBe('all');
    expect(titles()).toEqual(['Done task', 'Pending task']);
  });

  it('should show only pending tasks when the pending filter is selected', () => {
    render();

    component.setFilter(TaskStatus.Pending);
    fixture.detectChanges();

    expect(titles()).toEqual(['Pending task']);
  });

  it('should show only completed tasks when the completed filter is selected', () => {
    render();

    component.setFilter(TaskStatus.Completed);
    fixture.detectChanges();

    expect(titles()).toEqual(['Done task']);
  });

  it('should mark only completed tasks with the completed modifier', () => {
    render();

    expect(titles('.task-list__item--completed .task-list__title')).toEqual(['Done task']);
  });

  it('should show the empty state when there are no tasks', () => {
    tasks.set([]);

    render();

    expect(element.querySelector('.task-list')).toBeNull();
    expect(element.querySelector('.empty-state__message')?.textContent).toContain('Aún no tienes tareas.');
  });

  it('should show the empty message of the selected filter', () => {
    tasks.set([completedTask]);
    render();

    component.setFilter(TaskStatus.Pending);
    fixture.detectChanges();

    expect(element.querySelector('.empty-state__message')?.textContent).toContain('No tienes tareas pendientes.');
  });

  it('should hide categories when the feature flag is disabled', () => {
    render();

    expect(element.querySelector('.task-list__category')).toBeNull();
  });

  it('should show categories when the feature flag is enabled', () => {
    taskCategoriesEnabled.set(true);

    render();

    expect(element.querySelector('.task-list__category')?.textContent?.trim()).toBe('Trabajo');
  });

  it('should load the categories when the page is created', () => {
    render();

    expect(mockCategoryService.load).toHaveBeenCalledTimes(1);
  });

  it('should hide the category when it no longer exists', () => {
    taskCategoriesEnabled.set(true);
    categories.set([]);

    render();

    expect(element.querySelector('.task-list__category')).toBeNull();
  });

  it('should hide the add task button when the feature flag is disabled', () => {
    render();

    expect(element.querySelector('ion-fab-button')).toBeNull();
  });

  it('should show the add task button when the feature flag is enabled', () => {
    addTaskEnabled.set(true);

    render();

    expect(element.querySelector('ion-fab-button')).not.toBeNull();
  });

  it('should call openAddTask when the add button is clicked', () => {
    addTaskEnabled.set(true);
    render();
    spyOn(component, 'openAddTask').and.resolveTo();

    (element.querySelector('ion-fab-button') as HTMLElement).click();

    expect(component.openAddTask).toHaveBeenCalled();
  });

  it('should create and present the add task modal', async () => {
    render();

    await component.openAddTask();

    expect(mockModalController.create).toHaveBeenCalledWith({
      component: AddTaskComponent,
      cssClass: 'add-task-modal',
    });
    expect(mockModal.present).toHaveBeenCalled();
  });

  it('should hide the completion checkboxes when the feature flag is disabled', () => {
    render();

    expect(element.querySelectorAll('ion-checkbox').length).toBe(0);
  });

  it('should show a completion checkbox for each task when the feature flag is enabled', () => {
    completeTaskEnabled.set(true);

    render();

    expect(element.querySelectorAll('ion-checkbox').length).toBe(2);
  });

  it('should check only the completed tasks', () => {
    completeTaskEnabled.set(true);

    render();

    const checked = Array.from(element.querySelectorAll('ion-checkbox')).map((checkbox) => checkbox.checked);
    expect(checked).toEqual([true, false]);
  });

  it('should toggle the task when its checkbox changes', () => {
    completeTaskEnabled.set(true);
    render();

    element.querySelectorAll('ion-checkbox')[1].dispatchEvent(new CustomEvent('ionChange'));

    expect(mockTaskService.toggleCompletion).toHaveBeenCalledOnceWith(pendingTask);
  });

  it('should hide the delete buttons when the feature flag is disabled', () => {
    render();

    expect(element.querySelector('.task-list ion-button')).toBeNull();
  });

  it('should show a delete button for each task when the feature flag is enabled', () => {
    deleteTaskEnabled.set(true);

    render();

    expect(element.querySelectorAll('.task-list ion-button').length).toBe(2);
  });

  it('should ask for confirmation when the delete button is clicked', () => {
    deleteTaskEnabled.set(true);
    render();
    spyOn(component, 'confirmDelete').and.resolveTo();

    (element.querySelector('.task-list ion-button') as HTMLElement).click();

    expect(component.confirmDelete).toHaveBeenCalledOnceWith(completedTask);
    expect(mockTaskService.delete).not.toHaveBeenCalled();
  });

  it('should present a confirmation alert with the task title', async () => {
    render();

    await component.confirmDelete(pendingTask);

    const options = mockAlertController.create.calls.mostRecent().args[0];
    expect(options?.header).toBe('¿Eliminar tarea?');
    expect(options?.message).toContain('Pending task');
    expect(mockAlert.present).toHaveBeenCalled();
  });

  it('should delete the task when the deletion is confirmed', async () => {
    render();
    await component.confirmDelete(pendingTask);

    await alertButton('Eliminar')?.handler?.(undefined);

    expect(mockTaskService.delete).toHaveBeenCalledOnceWith('1');
  });

  it('should not delete the task when the deletion is cancelled', async () => {
    render();
    await component.confirmDelete(pendingTask);

    await alertButton('Cancelar')?.handler?.(undefined);

    expect(alertButton('Cancelar')?.role).toBe('cancel');
    expect(mockTaskService.delete).not.toHaveBeenCalled();
  });

  it('should hide the edit buttons when the feature flag is disabled', () => {
    render();

    expect(element.querySelector('ion-icon[name="create-outline"]')).toBeNull();
  });

  it('should show an edit button for each task when the feature flag is enabled', () => {
    editTaskEnabled.set(true);

    render();

    expect(element.querySelectorAll('ion-icon[name="create-outline"]').length).toBe(2);
  });

  it('should call openEditTask when the edit button is clicked', () => {
    editTaskEnabled.set(true);
    render();
    spyOn(component, 'openEditTask').and.resolveTo();

    (element.querySelector('.task-list ion-button') as HTMLElement).click();

    expect(component.openEditTask).toHaveBeenCalledOnceWith(completedTask);
  });

  it('should create and present the edit task modal with the task', async () => {
    render();

    await component.openEditTask(pendingTask);

    expect(mockModalController.create).toHaveBeenCalledWith({
      component: EditTaskComponent,
      componentProps: { task: pendingTask },
      cssClass: 'edit-task-modal',
    });
    expect(mockModal.present).toHaveBeenCalled();
  });

  it('should always show the search bar', () => {
    render();

    expect(element.querySelector('ion-searchbar')).not.toBeNull();
  });

  it('should update the search when the user types', () => {
    render();

    element
      .querySelector('ion-searchbar')
      ?.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'pending' } }));

    expect(component.search()).toBe('pending');
  });

  it('should show only the tasks whose title matches the search', () => {
    render();

    component.setSearch('pending');
    fixture.detectChanges();

    expect(titles()).toEqual(['Pending task']);
  });

  it('should combine the search with the status filter', () => {
    render();

    component.setSearch('task');
    component.setFilter(TaskStatus.Completed);
    fixture.detectChanges();

    expect(titles()).toEqual(['Done task']);
  });

  it('should show all tasks again when the search is cleared', () => {
    render();
    component.setSearch('pending');

    component.setSearch(null);
    fixture.detectChanges();

    expect(titles()).toEqual(['Done task', 'Pending task']);
  });

  it('should show a search message when no task matches', () => {
    render();

    component.setSearch('xyz');
    fixture.detectChanges();

    expect(element.querySelector('.empty-state__message')?.textContent).toContain(
      'No hay tareas que coincidan con la búsqueda.',
    );
  });

  it('should not search by category name', () => {
    taskCategoriesEnabled.set(true);
    render();

    component.setSearch('trabajo');
    fixture.detectChanges();

    expect(titles()).toEqual([]);
  });

  it('should hide the category filter when categories are disabled', () => {
    render();

    expect(element.querySelector('ion-select')).toBeNull();
  });

  it('should hide the category filter when there are no categories', () => {
    taskCategoriesEnabled.set(true);
    categories.set([]);

    render();

    expect(element.querySelector('ion-select')).toBeNull();
  });

  it('should show the category filter when categories are enabled', () => {
    taskCategoriesEnabled.set(true);

    render();

    expect(element.querySelector('ion-select')).not.toBeNull();
  });

  it('should show all categories in the category filter', () => {
    taskCategoriesEnabled.set(true);

    render();

    const options = Array.from(element.querySelectorAll('ion-select-option')).map((option) =>
      option.textContent?.trim(),
    );
    expect(options).toEqual(['Todas las categorías', 'Trabajo']);
  });

  it('should update the category filter when a category is selected', () => {
    taskCategoriesEnabled.set(true);
    render();

    element.querySelector('ion-select')?.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'c1' } }));

    expect(component.categoryFilter()).toBe('c1');
  });

  it('should show only the tasks of the selected category', () => {
    render();

    component.setCategoryFilter('c1');
    fixture.detectChanges();

    expect(titles()).toEqual(['Pending task']);
  });

  it('should combine the category filter with the status filter', () => {
    render();

    component.setCategoryFilter('c1');
    component.setFilter(TaskStatus.Completed);
    fixture.detectChanges();

    expect(element.querySelector('.empty-state__message')?.textContent).toContain(
      'No tienes tareas en esta categoría.',
    );
  });

  it('should show all tasks when the selected category no longer exists', () => {
    render();
    component.setCategoryFilter('c1');

    categories.set([]);
    fixture.detectChanges();

    expect(component.activeCategory()).toBe('all');
    expect(titles()).toEqual(['Done task', 'Pending task']);
  });

  it('should count the tasks of each status', () => {
    render();

    expect(titles('.status-filter__count')).toEqual(['2', '1', '1']);
  });

  it('should count only the tasks that match the search', () => {
    render();

    component.setSearch('pending');
    fixture.detectChanges();

    expect(titles('.status-filter__count')).toEqual(['1', '1', '0']);
  });

  it('should count only the tasks of the selected category', () => {
    render();

    component.setCategoryFilter('c1');
    fixture.detectChanges();

    expect(titles('.status-filter__count')).toEqual(['1', '1', '0']);
  });

  it('should show an icon for each status filter', () => {
    render();

    const icons = Array.from(element.querySelectorAll<HTMLIonIconElement>('.status-filter__icon')).map(
      (icon) => icon.name,
    );
    expect(icons).toEqual(['grid-outline', 'time-outline', 'checkmark-circle-outline']);
  });

  it('should color the category chip with the color of its category', () => {
    taskCategoriesEnabled.set(true);

    render();

    const chip = element.querySelector<HTMLElement>('.task-list__category');
    expect(chip?.style.getPropertyValue('--category-color')).toBe(categoryColor('c1'));
  });

  it('should not mark the category filter as active when no category is selected', () => {
    taskCategoriesEnabled.set(true);

    render();

    expect(element.querySelector('.category-filter--active')).toBeNull();
  });

  it('should mark the category filter as active when a category is selected', () => {
    taskCategoriesEnabled.set(true);
    render();

    component.setCategoryFilter('c1');
    fixture.detectChanges();

    expect(element.querySelector('.category-filter--active')).not.toBeNull();
  });

  it('should invite to create a task when there are no tasks', () => {
    tasks.set([]);

    render();

    expect(element.querySelector('.empty-state__title')?.textContent).toContain('Empieza tu lista');
  });

  it('should congratulate the user when there are no pending tasks', () => {
    tasks.set([completedTask]);
    render();

    component.setFilter(TaskStatus.Pending);
    fixture.detectChanges();

    expect(element.querySelector('.empty-state__title')?.textContent).toContain('¡Todo al día!');
    expect(element.querySelector('.empty-state--success')).not.toBeNull();
  });

  it('should not congratulate the user on the pending filter when there are no tasks', () => {
    tasks.set([]);
    render();

    component.setFilter(TaskStatus.Pending);
    fixture.detectChanges();

    expect(element.querySelector('.empty-state__title')?.textContent).toContain('Empieza tu lista');
    expect(element.querySelector('.empty-state--success')).toBeNull();
  });

  it('should show the completed empty state when no task is completed', () => {
    tasks.set([pendingTask]);
    render();

    component.setFilter(TaskStatus.Completed);
    fixture.detectChanges();

    expect(element.querySelector('.empty-state__title')?.textContent).toContain('Aún no completas tareas');
    expect(element.querySelector('.empty-state__message')?.textContent).toContain(
      'Las tareas que marques aparecerán aquí.',
    );
  });

  it('should show the search empty state title when no task matches', () => {
    render();

    component.setSearch('xyz');
    fixture.detectChanges();

    expect(element.querySelector('.empty-state__title')?.textContent).toContain('Sin resultados');
  });

  it('should show the category empty state title when the category has no tasks', () => {
    render();

    component.setCategoryFilter('c1');
    component.setFilter(TaskStatus.Completed);
    fixture.detectChanges();

    expect(element.querySelector('.empty-state__title')?.textContent).toContain('Nada por aquí');
  });

  it('should mark only the delete buttons as dangerous', () => {
    editTaskEnabled.set(true);
    deleteTaskEnabled.set(true);

    render();

    const icons = Array.from(element.querySelectorAll('.card-list__action--danger ion-icon')).map((icon) =>
      icon.getAttribute('name'),
    );
    expect(icons).toEqual(['trash-outline', 'trash-outline']);
  });

  it('should style the delete confirmation alert', async () => {
    render();

    await component.confirmDelete(pendingTask);

    expect(mockAlertController.create.calls.mostRecent().args[0]?.cssClass).toBe('confirm-alert');
    expect(alertButton('Cancelar')?.cssClass).toBe('confirm-alert__cancel');
    expect(alertButton('Eliminar')?.cssClass).toBe('confirm-alert__confirm');
  });
});
