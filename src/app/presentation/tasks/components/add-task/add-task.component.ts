import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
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
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';

@Component({
  selector: 'app-add-task',
  templateUrl: 'add-task.component.html',
  styleUrls: ['add-task.component.scss'],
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
export class AddTaskComponent {
  private readonly taskService = inject(TaskService);
  private readonly modalController = inject(ModalController);
  private readonly categoryService = inject(CategoryService);

  readonly flags = inject(FeatureFlagsService);
  readonly categories = this.categoryService.categories;

  readonly title = signal('');
  readonly dueDate = signal<string | null>(null);
  readonly categoryId = signal('');
  readonly canSave = computed(() => this.title().trim().length > 0);

  async save(): Promise<void> {
    if (!this.canSave()) {
      return;
    }
    this.taskService.add(this.title(), this.dueDate() || undefined, this.categoryId() || undefined);
    await this.close();
  }

  async close(): Promise<void> {
    await this.modalController.dismiss();
  }
}
