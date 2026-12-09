import { DatePipe } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, Input, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonDatetime,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { TaskService } from '@app/application/services/task.service';
import type { Task } from '@app/domain/models/task.model';

@Component({
  selector: 'app-edit-task',
  templateUrl: 'edit-task.component.html',
  styleUrls: ['edit-task.component.scss'],
  imports: [
    DatePipe,
    FormsModule,
    IonButton,
    IonButtons,
    IonDatetime,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonModal,
    IonTitle,
    IonToolbar,
  ],
})
export class EditTaskComponent implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly modalController = inject(ModalController);

  @Input({ required: true }) task!: Task;

  readonly title = signal('');
  readonly dueDate = signal<string | null>(null);
  readonly canSave = computed(() => this.title().trim().length > 0);

  ngOnInit(): void {
    this.title.set(this.task.title);
    this.dueDate.set(this.task.dueDate ?? null);
  }

  async save(): Promise<void> {
    if (!this.canSave()) {
      return;
    }
    this.taskService.update({ ...this.task, title: this.title().trim(), dueDate: this.dueDate() || undefined });
    await this.close();
  }

  async close(): Promise<void> {
    await this.modalController.dismiss();
  }
}
