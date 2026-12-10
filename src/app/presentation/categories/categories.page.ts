import { NgFor, NgIf } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  AlertController,
  IonButton,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSearchbar,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, albumsOutline, createOutline, folderOutline, searchOutline, trashOutline } from 'ionicons/icons';

import { CategoryService } from '@app/application/services/category.service';
import { TaskService } from '@app/application/services/task.service';
import type { Category } from '@app/domain/models/category.model';
import { matchesText } from '@app/domain/utils/text-search';
import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';
import { AddCategoryComponent } from '@app/presentation/categories/components/add-category/add-category.component';
import { EditCategoryComponent } from '@app/presentation/categories/components/edit-category/edit-category.component';
import { categoryColor } from '@app/presentation/shared/category-color';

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
    IonSearchbar,
    IonTitle,
    IonToolbar,
  ],
})
export class CategoriesPage {
  private readonly categoryService = inject(CategoryService);
  private readonly taskService = inject(TaskService);
  private readonly modalController = inject(ModalController);
  private readonly alertController = inject(AlertController);

  readonly flags = inject(FeatureFlagsService);
  readonly categoryColor = categoryColor;
  readonly categories = this.categoryService.categories;
  readonly search = signal('');

  readonly visibleCategories = computed(() =>
    this.categories().filter((category) => matchesText(category.title, this.search())),
  );

  readonly emptyInfo = computed(() =>
    this.search().trim()
      ? { icon: 'search-outline', title: 'Sin resultados', message: 'No hay categorías que coincidan con la búsqueda.' }
      : { icon: 'folder-outline', title: 'Organiza tus tareas', message: 'Aún no tienes categorías.' },
  );

  constructor() {
    addIcons({ add, albumsOutline, createOutline, folderOutline, searchOutline, trashOutline });
    this.categoryService.load();
  }

  setSearch(value?: string | null): void {
    this.search.set(value ?? '');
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

  async confirmDelete(category: Category): Promise<void> {
    const alert = await this.alertController.create({
      header: '¿Eliminar categoría?',
      message: `¿Seguro que deseas eliminar "${category.title}"?`,
      cssClass: 'confirm-alert',
      buttons: [
        { text: 'Cancelar', role: 'cancel', cssClass: 'confirm-alert__cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          cssClass: 'confirm-alert__confirm',
          handler: () => {
            this.categoryService.delete(category.id);
            this.taskService.clearCategory(category.id);
          },
        },
      ],
    });
    await alert.present();
  }
}
