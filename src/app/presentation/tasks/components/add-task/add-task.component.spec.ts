import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';

import { AddTaskComponent } from './add-task.component';

import { TaskService } from '@app/application/services/task.service';

describe('AddTaskComponent', () => {
  let component: AddTaskComponent;
  let fixture: ComponentFixture<AddTaskComponent>;
  let mockTaskService: jasmine.SpyObj<TaskService>;
  let mockModalController: jasmine.SpyObj<ModalController>;

  beforeEach(async () => {
    mockTaskService = jasmine.createSpyObj<TaskService>('TaskService', ['add']);
    mockModalController = jasmine.createSpyObj<ModalController>('ModalController', ['dismiss']);
    mockModalController.dismiss.and.resolveTo(true);

    await TestBed.configureTestingModule({
      imports: [AddTaskComponent],
      providers: [
        { provide: TaskService, useValue: mockTaskService },
        { provide: ModalController, useValue: mockModalController },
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
    const date = (fixture.nativeElement as HTMLElement).querySelector('.add-task__date');

    expect(date?.textContent?.trim()).toBe('Sin fecha');
    expect(date?.classList).toContain('add-task__date--empty');
  });

  it('should add the task without date and close the modal', async () => {
    component.title.set('Buy milk');

    await component.save();

    expect(mockTaskService.add).toHaveBeenCalledWith('Buy milk', undefined);
    expect(mockModalController.dismiss).toHaveBeenCalled();
  });

  it('should add the task with the selected date', async () => {
    component.title.set('Buy milk');
    component.dueDate.set('2026-12-15');

    await component.save();

    expect(mockTaskService.add).toHaveBeenCalledWith('Buy milk', '2026-12-15');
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
});
