import { InjectionToken } from '@angular/core';

import type { Category } from '@app/domain/models/category.model';

export interface CategoryRepository {
  findAll(): Category[];
  save(category: Category): void;
  delete(id: string): void;
}

export const CATEGORY_REPOSITORY = new InjectionToken<CategoryRepository>('CATEGORY_REPOSITORY');
