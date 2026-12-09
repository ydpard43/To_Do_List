import { TestBed } from '@angular/core/testing';

import { TaskService } from './task.service';

import type { TaskRepository } from '@app/application/ports/task.repository';
import { TASK_REPOSITORY } from '@app/application/ports/task.repository';
import type { Task } from '@app/domain/models/task.model';

describe('TaskService', () => {
  let service: TaskService;
  let mockRepository: jasmine.SpyObj<TaskRepository>;

  const olderTask: Task = { id: '1', title: 'Older', completed: false, createdAt: '2026-01-01T00:00:00.000Z' };
  const newerTask: Task = { id: '2', title: 'Newer', completed: true, createdAt: '2026-02-01T00:00:00.000Z' };

  beforeEach(() => {
    mockRepository = jasmine.createSpyObj<TaskRepository>('TaskRepository', ['findAll']);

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
});
