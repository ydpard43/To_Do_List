import { NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { folderOutline } from 'ionicons/icons';

import { CategoryService } from '@app/application/services/category.service';

@Component({
  selector: 'app-categories',
  templateUrl: 'categories.page.html',
  imports: [NgFor, NgIf, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonTitle, IonToolbar],
})
export class CategoriesPage {
  private readonly categoryService = inject(CategoryService);

  readonly categories = this.categoryService.categories;

  constructor() {
    addIcons({ folderOutline });
    this.categoryService.load();
  }
}
