import { TestBed } from '@angular/core/testing';

import { TaskService } from './task.service';

import type { TaskRepository } from '@app/application/ports/task.repository';
import { TASK_REPOSITORY } from '@app/application/ports/task.repository';
import { TaskStatus } from '@app/domain/models/task-status.enum';
import type { Task } from '@app/domain/models/task.model';

describe('TaskService', () => {
  let service: TaskService;
  let mockRepository: jasmine.SpyObj<TaskRepository>;

  const olderTask: Task = {
    id: '1',
    title: 'Older',
    status: TaskStatus.Pending,
    createdAt: '2026-01-01T00:00:00.000Z',
  };
  const newerTask: Task = {
    id: '2',
    title: 'Newer',
    status: TaskStatus.Completed,
    createdAt: '2026-02-01T00:00:00.000Z',
  };

  beforeEach(() => {
    mockRepository = jasmine.createSpyObj<TaskRepository>('TaskRepository', ['findAll', 'save', 'delete']);

    TestBed.configureTestingModule({
      providers: [{ provide: TASK_REPOSITORY, useValue: mockRepository }],
    });
    service = TestBed.inject(TaskService);
  });

  it('should start with an empty list', () => {
    expect(service.tasks()).toEqual([]);
  });

  it('should load the tasks from the repository', () => {
    mockRepository.findAll.and.returnValue([olderTask]);

    service.load();

    expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    expect(service.tasks()).toEqual([olderTask]);
  });

  it('should sort the tasks from newest to oldest', () => {
    mockRepository.findAll.and.returnValue([olderTask, newerTask]);

    service.load();

    expect(service.tasks().map(({ id }) => id)).toEqual(['2', '1']);
  });

  it('should keep an empty list when the repository has no tasks', () => {
    mockRepository.findAll.and.returnValue([]);

    service.load();

    expect(service.tasks()).toEqual([]);
  });

  it('should save a new pending task in the repository', () => {
    service.add('Buy milk', '2026-12-15');

    const [task] = mockRepository.save.calls.mostRecent().args;
    expect(task.title).toBe('Buy milk');
    expect(task.dueDate).toBe('2026-12-15');
    expect(task.status).toBe(TaskStatus.Pending);
    expect(task.id).toBeTruthy();
    expect(task.createdAt).toBeTruthy();
  });

  it('should add the new task at the top of the list', () => {
    mockRepository.findAll.and.returnValue([olderTask]);
    service.load();

    service.add('Buy milk');

    expect(service.tasks().map(({ title }) => title)).toEqual(['Buy milk', 'Older']);
  });

  it('should trim the title of the new task', () => {
    service.add('  Buy milk  ');

    expect(service.tasks()[0].title).toBe('Buy milk');
  });

  it('should create a task without due date when none is given', () => {
    service.add('Buy milk');

    expect(service.tasks()[0].dueDate).toBeUndefined();
  });

  it('should generate a different id for each task', () => {
    service.add('First');
    service.add('Second');

    const [second, first] = service.tasks();
    expect(first.id).not.toBe(second.id);
  });

  it('should complete a pending task and save it', () => {
    mockRepository.findAll.and.returnValue([olderTask]);
    service.load();

    service.toggleCompletion(olderTask);

    expect(mockRepository.save).toHaveBeenCalledOnceWith({ ...olderTask, status: TaskStatus.Completed });
    expect(service.tasks()[0].status).toBe(TaskStatus.Completed);
  });

  it('should reopen a completed task and save it', () => {
    mockRepository.findAll.and.returnValue([newerTask]);
    service.load();

    service.toggleCompletion(newerTask);

    expect(mockRepository.save).toHaveBeenCalledOnceWith({ ...newerTask, status: TaskStatus.Pending });
    expect(service.tasks()[0].status).toBe(TaskStatus.Pending);
  });

  it('should only change the toggled task', () => {
    mockRepository.findAll.and.returnValue([olderTask, newerTask]);
    service.load();

    service.toggleCompletion(olderTask);

    expect(service.tasks()).toEqual([newerTask, { ...olderTask, status: TaskStatus.Completed }]);
  });

  it('should keep the rest of the task data when toggling', () => {
    const task: Task = { ...olderTask, dueDate: '2026-12-15', categoryId: 'Trabajo' };
    mockRepository.findAll.and.returnValue([task]);
    service.load();

    service.toggleCompletion(task);

    expect(service.tasks()[0]).toEqual({ ...task, status: TaskStatus.Completed });
  });

  it('should delete the task from the repository', () => {
    mockRepository.findAll.and.returnValue([olderTask, newerTask]);
    service.load();

    service.delete('1');

    expect(mockRepository.delete).toHaveBeenCalledOnceWith('1');
  });

  it('should remove only the deleted task from the list', () => {
    mockRepository.findAll.and.returnValue([olderTask, newerTask]);
    service.load();

    service.delete('1');

    expect(service.tasks()).toEqual([newerTask]);
  });

  it('should save the updated task in the repository', () => {
    mockRepository.findAll.and.returnValue([olderTask]);
    service.load();

    service.update({ ...olderTask, title: 'Updated' });

    expect(mockRepository.save).toHaveBeenCalledOnceWith({ ...olderTask, title: 'Updated' });
  });

  it('should replace only the updated task in the list', () => {
    mockRepository.findAll.and.returnValue([olderTask, newerTask]);
    service.load();

    service.update({ ...olderTask, title: 'Updated', dueDate: '2026-12-20' });

    expect(service.tasks()).toEqual([newerTask, { ...olderTask, title: 'Updated', dueDate: '2026-12-20' }]);
  });

  it('should create a task with the given category', () => {
    service.add('Buy milk', undefined, 'c1');

    expect(service.tasks()[0].categoryId).toBe('c1');
  });

  it('should remove the category from the tasks that have it', () => {
    const categorizedTask: Task = { ...olderTask, categoryId: 'c1' };
    const otherTask: Task = { ...newerTask, categoryId: 'c2' };
    mockRepository.findAll.and.returnValue([categorizedTask, otherTask]);
    service.load();

    service.clearCategory('c1');

    expect(mockRepository.save).toHaveBeenCalledOnceWith({ ...categorizedTask, categoryId: undefined });
    expect(service.tasks()).toEqual([otherTask, { ...categorizedTask, categoryId: undefined }]);
  });

  it('should not save anything when no task has the category', () => {
    mockRepository.findAll.and.returnValue([olderTask, newerTask]);

    service.clearCategory('c1');

    expect(mockRepository.save).not.toHaveBeenCalled();
  });
});
