import type { OnInit } from '@angular/core';
import { Component, Input, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonHeader,
  IonIcon,
  IonInput,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { folderOutline, saveOutline } from 'ionicons/icons';

import { CategoryService } from '@app/application/services/category.service';
import type { Category } from '@app/domain/models/category.model';

@Component({
  selector: 'app-edit-category',
  templateUrl: 'edit-category.component.html',
  imports: [FormsModule, IonButton, IonButtons, IonHeader, IonIcon, IonInput, IonTitle, IonToolbar],
})
export class EditCategoryComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly modalController = inject(ModalController);

  @Input({ required: true }) category!: Category;

  readonly title = signal('');
  readonly canSave = computed(() => this.title().trim().length > 0);

  constructor() {
    addIcons({ folderOutline, saveOutline });
  }

  ngOnInit(): void {
    this.title.set(this.category.title);
  }

  async save(): Promise<void> {
    if (!this.canSave()) {
      return;
    }
    this.categoryService.update({ ...this.category, title: this.title().trim() });
    await this.close();
  }

  async close(): Promise<void> {
    await this.modalController.dismiss();
  }
}
