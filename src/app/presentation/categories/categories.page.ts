import { NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  IonButton,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, createOutline, folderOutline } from 'ionicons/icons';

import { CategoryService } from '@app/application/services/category.service';
import type { Category } from '@app/domain/models/category.model';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';
import { AddCategoryComponent } from '@app/presentation/categories/components/add-category/add-category.component';
import { EditCategoryComponent } from '@app/presentation/categories/components/edit-category/edit-category.component';

@Component({
  selector: 'app-categories',
  templateUrl: 'categories.page.html',
  imports: [
    NgFor,
    NgIf,
    IonButton,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToolbar,
  ],
})
export class CategoriesPage {
  private readonly categoryService = inject(CategoryService);
  private readonly modalController = inject(ModalController);

  readonly flags = inject(FeatureFlagsService);
  readonly categories = this.categoryService.categories;

  constructor() {
    addIcons({ add, createOutline, folderOutline });
    this.categoryService.load();
  }

  async openAddCategory(): Promise<void> {
    const modal = await this.modalController.create({
      component: AddCategoryComponent,
      cssClass: 'add-category-modal',
    });
    await modal.present();
  }

  async openEditCategory(category: Category): Promise<void> {
    const modal = await this.modalController.create({
      component: EditCategoryComponent,
      componentProps: { category },
      cssClass: 'edit-category-modal',
    });
    await modal.present();
  }
}
