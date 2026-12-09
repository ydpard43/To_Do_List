import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';

import { TasksPage } from './tasks.page';

import { TaskService } from '@app/application/services/task.service';
import { TaskStatus } from '@app/domain/models/task-status.enum';
import type { Task } from '@app/domain/models/task.model';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';
import { AddTaskComponent } from '@app/presentation/tasks/components/add-task/add-task.component';

describe('TasksPage', () => {
  let component: TasksPage;
  let fixture: ComponentFixture<TasksPage>;
  let element: HTMLElement;
  let mockTaskService: jasmine.SpyObj<TaskService>;
  let mockModalController: jasmine.SpyObj<ModalController>;
  let mockModal: jasmine.SpyObj<HTMLIonModalElement>;

  const tasks = signal<Task[]>([]);
  const taskCategoriesEnabled = signal(false);
  const addTaskEnabled = signal(false);
  const completeTaskEnabled = signal(false);

  const pendingTask: Task = {
    id: '1',
    title: 'Pending task',
    status: TaskStatus.Pending,
    createdAt: '2026-01-01T00:00:00.000Z',
    categoryId: 'Trabajo',
  };
  const completedTask: Task = { id: '2', title: 'Done task', status: TaskStatus.Completed, createdAt: '2026-01-02T00:00:00.000Z' };

  const titles = (selector = '.task-list__title'): (string | undefined)[] =>
    Array.from(element.querySelectorAll(selector)).map((title) => title.textContent?.trim());

  const render = (): void => {
    fixture = TestBed.createComponent(TasksPage);
    component = fixture.componentInstance;
    element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    tasks.set([completedTask, pendingTask]);
    taskCategoriesEnabled.set(false);
    addTaskEnabled.set(false);
    completeTaskEnabled.set(false);
    mockTaskService = jasmine.createSpyObj<TaskService>('TaskService', ['load', 'toggleCompletion'], { tasks });
    mockModal = jasmine.createSpyObj<HTMLIonModalElement>('HTMLIonModalElement', ['present']);
    mockModal.present.and.resolveTo();
    mockModalController = jasmine.createSpyObj<ModalController>('ModalController', ['create']);
    mockModalController.create.and.resolveTo(mockModal);

    await TestBed.configureTestingModule({
      imports: [TasksPage],
      providers: [
        { provide: TaskService, useValue: mockTaskService },
        { provide: FeatureFlagsService, useValue: { taskCategoriesEnabled, addTaskEnabled, completeTaskEnabled } },
        { provide: ModalController, useValue: mockModalController },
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
});
