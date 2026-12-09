import { DatePipe, NgFor, NgIf, NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  AlertController,
  IonButton,
  IonCheckbox,
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, checkmarkDoneOutline, createOutline, trashOutline } from 'ionicons/icons';

import { CategoryService } from '@app/application/services/category.service';
import { TaskService } from '@app/application/services/task.service';
import { TaskStatus } from '@app/domain/models/task-status.enum';
import type { Task } from '@app/domain/models/task.model';
import { matchesText } from '@app/domain/utils/text-search';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';
import { AddTaskComponent } from '@app/presentation/tasks/components/add-task/add-task.component';
import { EditTaskComponent } from '@app/presentation/tasks/components/edit-task/edit-task.component';

const TASK_FILTERS = [
  { value: 'all', label: 'Todas', emptyMessage: 'Aún no tienes tareas.' },
  { value: TaskStatus.Pending, label: 'Pendientes', emptyMessage: 'No tienes tareas pendientes.' },
  { value: TaskStatus.Completed, label: 'Completadas', emptyMessage: 'No tienes tareas completadas.' },
];

@Component({
  selector: 'app-tasks',
  templateUrl: 'tasks.page.html',
  styleUrls: ['tasks.page.scss'],
  imports: [
    DatePipe,
    NgFor,
    NgIf,
    NgTemplateOutlet,
    IonButton,
    IonCheckbox,
    IonChip,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
  ],
})
export class TasksPage {
  private readonly taskService = inject(TaskService);
  private readonly categoryService = inject(CategoryService);
  private readonly modalController = inject(ModalController);
  private readonly alertController = inject(AlertController);

  readonly flags = inject(FeatureFlagsService);
  readonly taskStatus = TaskStatus;
  readonly filters = TASK_FILTERS;
  readonly filter = signal('all');
  readonly search = signal('');
  readonly categoryFilter = signal('all');
  readonly categories = this.categoryService.categories;

  readonly categoryNames = computed<Record<string, string>>(() =>
    Object.fromEntries(this.categories().map(({ id, title }) => [id, title])),
  );

  readonly activeCategory = computed(() =>
    this.categoryNames()[this.categoryFilter()] ? this.categoryFilter() : 'all',
  );

  readonly visibleTasks = computed(() =>
    this.taskService
      .tasks()
      .filter(
        (task) =>
          (this.filter() === 'all' || task.status === this.filter()) &&
          (this.activeCategory() === 'all' || task.categoryId === this.activeCategory()) &&
          matchesText(task.title, this.search()),
      ),
  );

  readonly emptyMessage = computed(() => {
    if (this.search().trim()) {
      return 'No hay tareas que coincidan con la búsqueda.';
    }
    if (this.activeCategory() !== 'all') {
      return 'No tienes tareas en esta categoría.';
    }
    return TASK_FILTERS.find(({ value }) => value === this.filter())?.emptyMessage;
  });

  constructor() {
    addIcons({ add, checkmarkDoneOutline, createOutline, trashOutline });
    this.taskService.load();
    this.categoryService.load();
  }

  setFilter(value?: string | number): void {
    this.filter.set(String(value));
  }

  setSearch(value?: string | null): void {
    this.search.set(value ?? '');
  }

  setCategoryFilter(value?: string): void {
    this.categoryFilter.set(value ?? 'all');
  }

  toggleCompletion(task: Task): void {
    this.taskService.toggleCompletion(task);
  }

  async openEditTask(task: Task): Promise<void> {
    const modal = await this.modalController.create({
      component: EditTaskComponent,
      componentProps: { task },
      cssClass: 'edit-task-modal',
    });
    await modal.present();
  }

  async confirmDelete(task: Task): Promise<void> {
    const alert = await this.alertController.create({
      header: '¿Eliminar tarea?',
      message: `¿Seguro que deseas eliminar "${task.title}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.taskService.delete(task.id) },
      ],
    });
    await alert.present();
  }

  async openAddTask(): Promise<void> {
    const modal = await this.modalController.create({ component: AddTaskComponent, cssClass: 'add-task-modal' });
    await modal.present();
  }
}
