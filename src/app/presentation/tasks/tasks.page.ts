import { DatePipe, NgFor, NgIf, NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  AlertController,
  IonButton,
  IonCheckbox,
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
import {
  add,
  calendarOutline,
  checkmark,
  checkmarkCircleOutline,
  checkmarkDoneOutline,
  createOutline,
  funnelOutline,
  gridOutline,
  listOutline,
  pricetagOutline,
  searchOutline,
  timeOutline,
  trashOutline,
} from 'ionicons/icons';

import { CategoryService } from '@app/application/services/category.service';
import { TaskService } from '@app/application/services/task.service';
import { TaskStatus } from '@app/domain/models/task-status.enum';
import type { Task } from '@app/domain/models/task.model';
import { matchesText } from '@app/domain/utils/text-search';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';
import { categoryColor } from '@app/presentation/shared/category-color';
import { AddTaskComponent } from '@app/presentation/tasks/components/add-task/add-task.component';
import { EditTaskComponent } from '@app/presentation/tasks/components/edit-task/edit-task.component';

interface EmptyState {
  icon: string;
  title: string;
  message: string;
  success?: boolean;
}

const NO_TASKS: EmptyState = { icon: 'list-outline', title: 'Empieza tu lista', message: 'Aún no tienes tareas.' };
const NO_SEARCH_RESULTS: EmptyState = {
  icon: 'search-outline',
  title: 'Sin resultados',
  message: 'No hay tareas que coincidan con la búsqueda.',
};
const NO_CATEGORY_TASKS: EmptyState = {
  icon: 'pricetag-outline',
  title: 'Nada por aquí',
  message: 'No tienes tareas en esta categoría.',
};

const TASK_FILTERS = [
  { value: 'all', label: 'Todas', icon: 'grid-outline', emptyState: NO_TASKS },
  {
    value: TaskStatus.Pending,
    label: 'Pendientes',
    icon: 'time-outline',
    emptyState: {
      icon: 'checkmark-circle-outline',
      title: '¡Todo al día!',
      message: 'No tienes tareas pendientes. Disfruta de tu tiempo.',
      success: true,
    },
  },
  {
    value: TaskStatus.Completed,
    label: 'Completadas',
    icon: 'checkmark-circle-outline',
    emptyState: {
      icon: 'checkmark-done-outline',
      title: 'Aún no completas tareas',
      message: 'Las tareas que marques aparecerán aquí.',
    },
  },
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
  readonly categoryColor = categoryColor;
  readonly filters = TASK_FILTERS;
  readonly today = new Date();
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

  readonly filteredTasks = computed(() =>
    this.taskService
      .tasks()
      .filter(
        (task) =>
          (this.activeCategory() === 'all' || task.categoryId === this.activeCategory()) &&
          matchesText(task.title, this.search()),
      ),
  );

  readonly statusCounts = computed<Record<string, number>>(() => {
    const tasks = this.filteredTasks();
    return {
      all: tasks.length,
      [TaskStatus.Pending]: tasks.filter((task) => task.status === TaskStatus.Pending).length,
      [TaskStatus.Completed]: tasks.filter((task) => task.status === TaskStatus.Completed).length,
    };
  });

  readonly visibleTasks = computed(() =>
    this.filteredTasks().filter((task) => this.filter() === 'all' || task.status === this.filter()),
  );

  readonly emptyInfo = computed<EmptyState>(() => {
    if (this.search().trim()) {
      return NO_SEARCH_RESULTS;
    }
    if (this.activeCategory() !== 'all') {
      return NO_CATEGORY_TASKS;
    }
    if (this.filteredTasks().length === 0) {
      return NO_TASKS;
    }
    return (TASK_FILTERS.find(({ value }) => value === this.filter()) ?? TASK_FILTERS[0]).emptyState;
  });

  constructor() {
    addIcons({
      add,
      calendarOutline,
      checkmark,
      checkmarkCircleOutline,
      checkmarkDoneOutline,
      createOutline,
      funnelOutline,
      gridOutline,
      listOutline,
      pricetagOutline,
      searchOutline,
      timeOutline,
      trashOutline,
    });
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
      cssClass: 'confirm-alert',
      buttons: [
        { text: 'Cancelar', role: 'cancel', cssClass: 'confirm-alert__cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          cssClass: 'confirm-alert__confirm',
          handler: () => this.taskService.delete(task.id),
        },
      ],
    });
    await alert.present();
  }

  async openAddTask(): Promise<void> {
    const modal = await this.modalController.create({ component: AddTaskComponent, cssClass: 'add-task-modal' });
    await modal.present();
  }
}
