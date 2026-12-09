import { Injectable } from '@angular/core';

import type { TaskRepository } from '@app/application/ports/task.repository';
import type { Task } from '@app/domain/models/task.model';

export const TASKS_STORAGE_KEY = 'tasks';

@Injectable({ providedIn: 'root' })
export class LocalStorageTaskRepository implements TaskRepository {
  findAll(): Task[] {
    try {
      return JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) ?? '[]') as Task[];
    } catch {
      return [];
    }
  }

  save(task: Task): void {
    const tasks = this.findAll().filter(({ id }) => id !== task.id);
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify([...tasks, task]));
  }

  delete(id: string): void {
    const tasks = this.findAll().filter((task) => task.id !== id);
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  }
}
