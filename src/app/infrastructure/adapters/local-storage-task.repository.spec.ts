import { LocalStorageTaskRepository, TASKS_STORAGE_KEY } from './local-storage-task.repository';

import { TaskStatus } from '@app/domain/models/task-status.enum';
import type { Task } from '@app/domain/models/task.model';

describe('LocalStorageTaskRepository', () => {
  let repository: LocalStorageTaskRepository;

  const task: Task = { id: '1', title: 'Buy milk', status: TaskStatus.Pending, createdAt: '2026-03-01T00:00:00.000Z' };

  beforeEach(() => {
    localStorage.clear();
    repository = new LocalStorageTaskRepository();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should return an empty list when nothing is stored', () => {
    const tasks = repository.findAll();

    expect(tasks).toEqual([]);
  });

  it('should return the stored tasks', () => {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify([task]));

    const tasks = repository.findAll();

    expect(tasks).toEqual([task]);
  });

  it('should return an empty list when the stored data is corrupted', () => {
    localStorage.setItem(TASKS_STORAGE_KEY, 'not-json');

    const tasks = repository.findAll();

    expect(tasks).toEqual([]);
  });

  it('should read from the tasks storage key', () => {
    spyOn(localStorage, 'getItem').and.callThrough();

    repository.findAll();

    expect(localStorage.getItem).toHaveBeenCalledWith(TASKS_STORAGE_KEY);
  });

  it('should save a new task', () => {
    repository.save(task);

    expect(repository.findAll()).toEqual([task]);
  });

  it('should keep the existing tasks when saving a new one', () => {
    const otherTask: Task = { ...task, id: '2', title: 'Walk the dog' };
    repository.save(task);

    repository.save(otherTask);

    expect(repository.findAll()).toEqual([task, otherTask]);
  });

  it('should replace a task with the same id', () => {
    repository.save(task);

    repository.save({ ...task, title: 'Buy bread' });

    expect(repository.findAll()).toEqual([{ ...task, title: 'Buy bread' }]);
  });

  it('should delete the task with the given id', () => {
    const otherTask: Task = { ...task, id: '2', title: 'Walk the dog' };
    repository.save(task);
    repository.save(otherTask);

    repository.delete('1');

    expect(repository.findAll()).toEqual([otherTask]);
  });

  it('should keep all tasks when deleting an unknown id', () => {
    repository.save(task);

    repository.delete('missing');

    expect(repository.findAll()).toEqual([task]);
  });
});
