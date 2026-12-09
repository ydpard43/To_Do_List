import { Injectable, inject, signal } from '@angular/core';

import { TASK_REPOSITORY } from '@app/application/ports/task.repository';
import { TaskStatus } from '@app/domain/models/task-status.enum';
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

  add(title: string, dueDate?: string, categoryId?: string): void {
    const task: Task = {
      id: crypto.randomUUID(),
      title: title.trim(),
      status: TaskStatus.Pending,
      createdAt: new Date().toISOString(),
      dueDate,
      categoryId,
    };
    this.repository.save(task);
    this.state.update((tasks) => [task, ...tasks]);
  }

  update(task: Task): void {
    this.repository.save(task);
    this.state.update((tasks) => tasks.map((current) => (current.id === task.id ? task : current)));
  }

  toggleCompletion(task: Task): void {
    const status = task.status === TaskStatus.Completed ? TaskStatus.Pending : TaskStatus.Completed;
    this.update({ ...task, status });
  }

  delete(id: string): void {
    this.repository.delete(id);
    this.state.update((tasks) => tasks.filter((task) => task.id !== id));
  }

  clearCategory(categoryId: string): void {
    this.repository
      .findAll()
      .filter((task) => task.categoryId === categoryId)
      .forEach((task) => this.update({ ...task, categoryId: undefined }));
  }
}
