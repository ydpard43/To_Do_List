import { Injectable } from '@angular/core';

import type { CategoryRepository } from '@app/application/ports/category.repository';
import type { Category } from '@app/domain/models/category.model';

export const CATEGORIES_STORAGE_KEY = 'categories';

@Injectable({ providedIn: 'root' })
export class LocalStorageCategoryRepository implements CategoryRepository {
  findAll(): Category[] {
    try {
      return JSON.parse(localStorage.getItem(CATEGORIES_STORAGE_KEY) ?? '[]') as Category[];
    } catch {
      return [];
    }
  }

  save(category: Category): void {
    const categories = this.findAll().filter(({ id }) => id !== category.id);
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify([...categories, category]));
  }

  delete(id: string): void {
    const categories = this.findAll().filter((category) => category.id !== id);
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  }
}
