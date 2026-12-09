import { Injectable, inject, signal } from '@angular/core';

import { CATEGORY_REPOSITORY } from '@app/application/ports/category.repository';
import type { Category } from '@app/domain/models/category.model';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly repository = inject(CATEGORY_REPOSITORY);
  private readonly state = signal<Category[]>([]);

  readonly categories = this.state.asReadonly();

  load(): void {
    const categories = this.repository.findAll().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    this.state.set(categories);
  }
}
