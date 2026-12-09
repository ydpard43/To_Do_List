import { InjectionToken } from '@angular/core';

import type { Category } from '@app/domain/models/category.model';

export interface CategoryRepository {
  findAll(): Category[];
}

export const CATEGORY_REPOSITORY = new InjectionToken<CategoryRepository>('CATEGORY_REPOSITORY');
