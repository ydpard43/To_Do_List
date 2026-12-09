import type { TaskStatus } from '@app/domain/models/task-status.enum';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: string;
  categoryId?: string;
  dueDate?: string;
}
