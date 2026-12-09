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

  add(title: string): void {
    const category: Category = {
      id: crypto.randomUUID(),
      title: title.trim(),
      createdAt: new Date().toISOString(),
    };
    this.repository.save(category);
    this.state.update((categories) => [category, ...categories]);
  }

  update(category: Category): void {
    this.repository.save(category);
    this.state.update((categories) => categories.map((current) => (current.id === category.id ? category : current)));
  }

  delete(id: string): void {
    this.repository.delete(id);
    this.state.update((categories) => categories.filter((category) => category.id !== id));
  }
}
