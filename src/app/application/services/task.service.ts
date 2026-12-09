import { Injectable, inject, signal } from '@angular/core';

import { TASK_REPOSITORY } from '@app/application/ports/task.repository';
import type { Task } from '@app/domain/models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly repository = inject(TASK_REPOSITORY);
  private readonly state = signal<Task[]>([]);

  readonly tasks = this.state.asReadonly();

  load(): void {
    const tasks = this.repository.findAll().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    this.state.set(tasks);
  }

  add(title: string, dueDate?: string): void {
    const task: Task = {
      id: crypto.randomUUID(),
      title: title.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
      dueDate,
    };
    this.repository.save(task);
    this.state.update((tasks) => [task, ...tasks]);
  }
}
