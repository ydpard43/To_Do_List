import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';

import { AddTaskComponent } from './add-task.component';

import { CategoryService } from '@app/application/services/category.service';
import { TaskService } from '@app/application/services/task.service';
import type { Category } from '@app/domain/models/category.model';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';
import { categoryColor } from '@app/presentation/shared/category-color';

describe('AddTaskComponent', () => {
  let component: AddTaskComponent;
  let fixture: ComponentFixture<AddTaskComponent>;
  let mockTaskService: jasmine.SpyObj<TaskService>;
  let mockModalController: jasmine.SpyObj<ModalController>;

  const categories = signal<Category[]>([]);
  const taskCategoriesEnabled = signal(false);

  const category: Category = { id: 'c1', title: 'Casa', createdAt: '2026-12-01T10:00:00.000Z' };

  const element = (): HTMLElement => fixture.nativeElement as HTMLElement;

  const cssColor = (color: string): string => {
    const sample = document.createElement('span');
    sample.style.background = color;
    return sample.style.background;
  };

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

  it('should ask to select a date when no date is selected', () => {
    const date = element().querySelector('.add-task__date');

    expect(date?.textContent?.trim()).toBe('Selecciona una fecha');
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

  it('should hide the clear date button when no date is selected', () => {
    expect(element().querySelector('.modal-form__clear')).toBeNull();
  });

  it('should show the clear date button when a date is selected', () => {
    component.dueDate.set('2026-12-15');

    fixture.detectChanges();

    expect(element().querySelector('.modal-form__clear')).not.toBeNull();
  });

  it('should remove the date when the clear date button is clicked', () => {
    component.dueDate.set('2026-12-15');
    fixture.detectChanges();

    element().querySelector<HTMLButtonElement>('.modal-form__clear')?.click();
    fixture.detectChanges();

    expect(component.dueDate()).toBeNull();
    expect(element().querySelector('.add-task__date')?.textContent?.trim()).toBe('Selecciona una fecha');
  });

  it('should show a neutral dot when no category is selected', () => {
    taskCategoriesEnabled.set(true);

    fixture.detectChanges();

    expect(element().querySelector<HTMLElement>('.modal-form__dot')?.style.background).toBe('');
  });

  it('should color the dot with the color of the selected category', () => {
    taskCategoriesEnabled.set(true);
    component.categoryId.set('c1');

    fixture.detectChanges();

    expect(element().querySelector<HTMLElement>('.modal-form__dot')?.style.background).toBe(
      cssColor(categoryColor('c1')),
    );
  });
});
