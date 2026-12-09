import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';

import { EditTaskComponent } from './edit-task.component';

import { TaskService } from '@app/application/services/task.service';
import { TaskStatus } from '@app/domain/models/task-status.enum';
import type { Task } from '@app/domain/models/task.model';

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
    categoryId: 'Casa',
  };

  const render = (taskToEdit: Task): void => {
    fixture = TestBed.createComponent(EditTaskComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('task', taskToEdit);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    mockTaskService = jasmine.createSpyObj<TaskService>('TaskService', ['update']);
    mockModalController = jasmine.createSpyObj<ModalController>('ModalController', ['dismiss']);
    mockModalController.dismiss.and.resolveTo(true);

    await TestBed.configureTestingModule({
      imports: [EditTaskComponent],
      providers: [
        { provide: TaskService, useValue: mockTaskService },
        { provide: ModalController, useValue: mockModalController },
      ],
    }).compileComponents();
  });

  it('should fill the form with the task data', () => {
    render(task);

    expect(component.title()).toBe('Buy milk');
    expect(component.dueDate()).toBe('2026-12-15');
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
});
