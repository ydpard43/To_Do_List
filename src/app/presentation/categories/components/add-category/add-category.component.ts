import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { CategoryService } from '@app/application/services/category.service';

@Component({
  selector: 'app-add-category',
  templateUrl: 'add-category.component.html',
  styleUrls: ['add-category.component.scss'],
  imports: [FormsModule, IonButton, IonButtons, IonHeader, IonInput, IonItem, IonList, IonTitle, IonToolbar],
})
export class AddCategoryComponent {
  private readonly categoryService = inject(CategoryService);
  private readonly modalController = inject(ModalController);

  readonly title = signal('');
  readonly canSave = computed(() => this.title().trim().length > 0);

  async save(): Promise<void> {
    if (!this.canSave()) {
      return;
    }
    this.categoryService.add(this.title());
    await this.close();
  }

  async close(): Promise<void> {
    await this.modalController.dismiss();
  }
}
