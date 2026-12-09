import { NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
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
import { add, folderOutline } from 'ionicons/icons';

import { CategoryService } from '@app/application/services/category.service';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';
import { AddCategoryComponent } from '@app/presentation/categories/components/add-category/add-category.component';

@Component({
  selector: 'app-categories',
  templateUrl: 'categories.page.html',
  imports: [
    NgFor,
    NgIf,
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
    addIcons({ add, folderOutline });
    this.categoryService.load();
  }

  async openAddCategory(): Promise<void> {
    const modal = await this.modalController.create({
      component: AddCategoryComponent,
      cssClass: 'add-category-modal',
    });
    await modal.present();
  }
}
