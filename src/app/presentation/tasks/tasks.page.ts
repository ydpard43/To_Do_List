import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, checkmarkDoneOutline } from 'ionicons/icons';

import { TaskService } from '@app/application/services/task.service';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';
import { AddTaskComponent } from '@app/presentation/tasks/components/add-task/add-task.component';

const TASK_FILTERS = [
  { value: 'all', label: 'Todas', emptyMessage: 'Aún no tienes tareas.' },
  { value: 'pending', label: 'Pendientes', emptyMessage: 'No tienes tareas pendientes.' },
  { value: 'completed', label: 'Completadas', emptyMessage: 'No tienes tareas completadas.' },
];

@Component({
  selector: 'app-tasks',
  templateUrl: 'tasks.page.html',
  styleUrls: ['tasks.page.scss'],
  imports: [
    DatePipe,
    NgFor,
    NgIf,
    IonChip,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonSegment,
    IonSegmentButton,
    IonTitle,
    IonToolbar,
  ],
})
export class TasksPage {
  private readonly taskService = inject(TaskService);
  private readonly modalController = inject(ModalController);

  readonly flags = inject(FeatureFlagsService);
  readonly filters = TASK_FILTERS;
  readonly filter = signal('all');

  readonly visibleTasks = computed(() => {
    const tasks = this.taskService.tasks();
    if (this.filter() === 'all') {
      return tasks;
    }
    return tasks.filter((task) => task.completed === (this.filter() === 'completed'));
  });

  readonly emptyMessage = computed(() => TASK_FILTERS.find(({ value }) => value === this.filter())?.emptyMessage);

  constructor() {
    addIcons({ add, checkmarkDoneOutline });
    this.taskService.load();
  }

  setFilter(value?: string | number): void {
    this.filter.set(String(value));
  }

  async openAddTask(): Promise<void> {
    const modal = await this.modalController.create({ component: AddTaskComponent, cssClass: 'add-task-modal' });
    await modal.present();
  }
}
