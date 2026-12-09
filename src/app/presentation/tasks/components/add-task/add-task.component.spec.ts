import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';

import { AddTaskComponent } from './add-task.component';

import { CategoryService } from '@app/application/services/category.service';
import { TaskService } from '@app/application/services/task.service';
import type { Category } from '@app/domain/models/category.model';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';

describe('AddTaskComponent', () => {
  let component: AddTaskComponent;
  let fixture: ComponentFixture<AddTaskComponent>;
  let mockTaskService: jasmine.SpyObj<TaskService>;
  let mockModalController: jasmine.SpyObj<ModalController>;

  const categories = signal<Category[]>([]);
  const taskCategoriesEnabled = signal(false);

  const category: Category = { id: 'c1', title: 'Casa', createdAt: '2026-12-01T10:00:00.000Z' };

  const element = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    categories.set([category]);
    taskCategoriesEnabled.set(false);
    mockTaskService = jasmine.createSpyObj<TaskService>('TaskService', ['add']);
    mockModalController = jasmine.createSpyObj<ModalController>('ModalController', ['dismiss']);
    mockModalController.dismiss.and.resolveTo(true);

    await TestBed.configureTestingModule({
      imports: [AddTaskComponent],
      providers: [
        { provide: TaskService, useValue: mockTaskService },
        { provide: ModalController, useValue: mockModalController },
        { provide: CategoryService, useValue: { categories } },
        { provide: FeatureFlagsService, useValue: { taskCategoriesEnabled } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddTaskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should start with an empty form', () => {
    expect(component.title()).toBe('');
    expect(component.dueDate()).toBeNull();
    expect(component.categoryId()).toBe('');
  });

  it('should not allow saving when the title is empty', () => {
    component.title.set('');

    expect(component.canSave()).toBeFalse();
  });

  it('should not allow saving when the title only has spaces', () => {
    component.title.set('   ');

    expect(component.canSave()).toBeFalse();
  });

  it('should allow saving when the title has text', () => {
    component.title.set('Buy milk');

    expect(component.canSave()).toBeTrue();
  });

  it('should show "Sin fecha" when no date is selected', () => {
    const date = element().querySelector('.add-task__date');

    expect(date?.textContent?.trim()).toBe('Sin fecha');
    expect(date?.classList).toContain('add-task__date--empty');
  });

  it('should add the task without date and close the modal', async () => {
    component.title.set('Buy milk');

    await component.save();

    expect(mockTaskService.add).toHaveBeenCalledWith('Buy milk', undefined, undefined);
    expect(mockModalController.dismiss).toHaveBeenCalled();
  });

  it('should add the task with the selected date', async () => {
    component.title.set('Buy milk');
    component.dueDate.set('2026-12-15');

    await component.save();

    expect(mockTaskService.add).toHaveBeenCalledWith('Buy milk', '2026-12-15', undefined);
  });

  it('should not add the task nor close the modal when the title is empty', async () => {
    component.title.set('   ');

    await component.save();

    expect(mockTaskService.add).not.toHaveBeenCalled();
    expect(mockModalController.dismiss).not.toHaveBeenCalled();
  });

  it('should close the modal without adding a task', async () => {
    await component.close();

    expect(mockModalController.dismiss).toHaveBeenCalled();
    expect(mockTaskService.add).not.toHaveBeenCalled();
  });

  it('should hide the category select when categories are disabled', () => {
    expect(element().querySelector('ion-select')).toBeNull();
  });

  it('should hide the category select when there are no categories', () => {
    taskCategoriesEnabled.set(true);
    categories.set([]);

    fixture.detectChanges();

    expect(element().querySelector('ion-select')).toBeNull();
  });

  it('should show the categories and a no category option when categories are enabled', () => {
    taskCategoriesEnabled.set(true);

    fixture.detectChanges();

    const options = Array.from(element().querySelectorAll('ion-select-option')).map((option) =>
      option.textContent?.trim(),
    );
    expect(options).toEqual(['Sin categoría', 'Casa']);
  });

  it('should add the task with the selected category', async () => {
    component.title.set('Buy milk');
    component.categoryId.set('c1');

    await component.save();

    expect(mockTaskService.add).toHaveBeenCalledWith('Buy milk', undefined, 'c1');
  });
});
