import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';

import { EditTaskComponent } from './edit-task.component';

import { CategoryService } from '@app/application/services/category.service';
import { TaskService } from '@app/application/services/task.service';
import type { Category } from '@app/domain/models/category.model';
import { TaskStatus } from '@app/domain/models/task-status.enum';
import type { Task } from '@app/domain/models/task.model';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';
import { categoryColor } from '@app/presentation/shared/category-color';

describe('EditTaskComponent', () => {
  let component: EditTaskComponent;
  let fixture: ComponentFixture<EditTaskComponent>;
  let mockTaskService: jasmine.SpyObj<TaskService>;
  let mockModalController: jasmine.SpyObj<ModalController>;

  const task: Task = {
    id: '1',
    title: 'Buy milk',
    status: TaskStatus.Completed,
    createdAt: '2026-12-01T10:00:00.000Z',
    dueDate: '2026-12-15',
    categoryId: 'c1',
  };

  const categories = signal<Category[]>([]);
  const taskCategoriesEnabled = signal(false);

  const home: Category = { id: 'c1', title: 'Casa', createdAt: '2026-12-01T10:00:00.000Z' };
  const work: Category = { id: 'c2', title: 'Trabajo', createdAt: '2026-12-02T10:00:00.000Z' };

  const cssColor = (color: string): string => {
    const sample = document.createElement('span');
    sample.style.background = color;
    return sample.style.background;
  };

  const render = (taskToEdit: Task): void => {
    fixture = TestBed.createComponent(EditTaskComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('task', taskToEdit);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    categories.set([work, home]);
    taskCategoriesEnabled.set(false);
    mockTaskService = jasmine.createSpyObj<TaskService>('TaskService', ['update']);
    mockModalController = jasmine.createSpyObj<ModalController>('ModalController', ['dismiss']);
    mockModalController.dismiss.and.resolveTo(true);

    await TestBed.configureTestingModule({
      imports: [EditTaskComponent],
      providers: [
        { provide: TaskService, useValue: mockTaskService },
        { provide: ModalController, useValue: mockModalController },
        { provide: CategoryService, useValue: { categories } },
        { provide: FeatureFlagsService, useValue: { taskCategoriesEnabled } },
      ],
    }).compileComponents();
  });

  it('should fill the form with the task data', () => {
    render(task);

    expect(component.title()).toBe('Buy milk');
    expect(component.dueDate()).toBe('2026-12-15');
    expect(component.categoryId()).toBe('c1');
  });

  it('should start without date when the task has none', () => {
    render({ ...task, dueDate: undefined });

    expect(component.dueDate()).toBeNull();
  });

  it('should show the task date in the form', () => {
    render(task);

    const date = (fixture.nativeElement as HTMLElement).querySelector('.edit-task__date');

    expect(date?.classList).not.toContain('edit-task__date--empty');
  });

  it('should not allow saving when the title is cleared', () => {
    render(task);

    component.title.set('   ');

    expect(component.canSave()).toBeFalse();
  });

  it('should update the title and date keeping the rest of the task', async () => {
    render(task);
    component.title.set('  Buy bread  ');
    component.dueDate.set('2026-12-20');

    await component.save();

    expect(mockTaskService.update).toHaveBeenCalledOnceWith({ ...task, title: 'Buy bread', dueDate: '2026-12-20' });
    expect(mockModalController.dismiss).toHaveBeenCalled();
  });

  it('should remove the date when it is cleared', async () => {
    render(task);
    component.dueDate.set(null);

    await component.save();

    expect(mockTaskService.update).toHaveBeenCalledOnceWith({ ...task, dueDate: undefined });
  });

  it('should not update the task nor close the modal when the title is empty', async () => {
    render(task);
    component.title.set('');

    await component.save();

    expect(mockTaskService.update).not.toHaveBeenCalled();
    expect(mockModalController.dismiss).not.toHaveBeenCalled();
  });

  it('should close the modal without updating the task', async () => {
    render(task);

    await component.close();

    expect(mockModalController.dismiss).toHaveBeenCalled();
    expect(mockTaskService.update).not.toHaveBeenCalled();
  });

  it('should start without category when the task has none', () => {
    render({ ...task, categoryId: undefined });

    expect(component.categoryId()).toBe('');
  });

  it('should hide the category select when categories are disabled', () => {
    render(task);

    expect((fixture.nativeElement as HTMLElement).querySelector('ion-select')).toBeNull();
  });

  it('should show the category select when categories are enabled', () => {
    taskCategoriesEnabled.set(true);

    render(task);

    expect((fixture.nativeElement as HTMLElement).querySelectorAll('ion-select-option').length).toBe(3);
  });

  it('should change the category of the task', async () => {
    render(task);
    component.categoryId.set('c2');

    await component.save();

    expect(mockTaskService.update).toHaveBeenCalledOnceWith({ ...task, categoryId: 'c2' });
  });

  it('should remove the category when no category is selected', async () => {
    render(task);
    component.categoryId.set('');

    await component.save();

    expect(mockTaskService.update).toHaveBeenCalledOnceWith({ ...task, categoryId: undefined });
  });

  it('should show the clear date button when the task has a date', () => {
    render(task);

    expect((fixture.nativeElement as HTMLElement).querySelector('.modal-form__clear')).not.toBeNull();
  });

  it('should hide the clear date button when the task has no date', () => {
    render({ ...task, dueDate: undefined });

    expect((fixture.nativeElement as HTMLElement).querySelector('.modal-form__clear')).toBeNull();
  });

  it('should remove the date when the clear date button is clicked', async () => {
    render(task);

    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.modal-form__clear')?.click();
    await component.save();

    expect(mockTaskService.update).toHaveBeenCalledOnceWith({ ...task, dueDate: undefined });
  });

  it('should color the dot with the color of the task category', () => {
    taskCategoriesEnabled.set(true);

    render(task);

    const dot = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.modal-form__dot');
    expect(dot?.style.background).toBe(cssColor(categoryColor('c1')));
  });
});
