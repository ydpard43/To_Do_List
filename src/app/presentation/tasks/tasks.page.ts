import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkDoneOutline } from 'ionicons/icons';

import { TaskService } from '@app/application/services/task.service';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';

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
    addIcons({ checkmarkDoneOutline });
    this.taskService.load();
  }

  setFilter(value?: string | number): void {
    this.filter.set(String(value));
  }
}
