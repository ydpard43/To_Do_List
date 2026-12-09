import { InjectionToken } from '@angular/core';

import type { Task } from '@app/domain/models/task.model';

export interface TaskRepository {
  findAll(): Task[];
  save(task: Task): void;
  delete(id: string): void;
}

export const TASK_REPOSITORY = new InjectionToken<TaskRepository>('TASK_REPOSITORY');
