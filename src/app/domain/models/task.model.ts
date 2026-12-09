export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  categoryId?: string;
  dueDate?: string;
}
