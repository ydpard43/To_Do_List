import { DatePipe, NgFor, NgIf } from '@angular/common';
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
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { CategoryService } from '@app/application/services/category.service';
import { TaskService } from '@app/application/services/task.service';
import type { Task } from '@app/domain/models/task.model';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';

@Component({
  selector: 'app-edit-task',
  templateUrl: 'edit-task.component.html',
  styleUrls: ['edit-task.component.scss'],
  imports: [
    DatePipe,
    FormsModule,
    NgFor,
    NgIf,
    IonButton,
    IonButtons,
    IonDatetime,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonModal,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
  ],
})
export class EditTaskComponent implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly modalController = inject(ModalController);
  private readonly categoryService = inject(CategoryService);

  readonly flags = inject(FeatureFlagsService);
  readonly categories = this.categoryService.categories;

  @Input({ required: true }) task!: Task;

  readonly title = signal('');
  readonly dueDate = signal<string | null>(null);
  readonly categoryId = signal('');
  readonly canSave = computed(() => this.title().trim().length > 0);

  ngOnInit(): void {
    this.title.set(this.task.title);
    this.dueDate.set(this.task.dueDate ?? null);
    this.categoryId.set(this.task.categoryId ?? '');
  }

  async save(): Promise<void> {
    if (!this.canSave()) {
      return;
    }
    this.taskService.update({
      ...this.task,
      title: this.title().trim(),
      dueDate: this.dueDate() || undefined,
      categoryId: this.categoryId() || undefined,
    });
    await this.close();
  }

  async close(): Promise<void> {
    await this.modalController.dismiss();
  }
}
