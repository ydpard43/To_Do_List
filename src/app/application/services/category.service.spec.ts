import { TestBed } from '@angular/core/testing';

import { CategoryService } from './category.service';

import type { CategoryRepository } from '@app/application/ports/category.repository';
import { CATEGORY_REPOSITORY } from '@app/application/ports/category.repository';
import type { Category } from '@app/domain/models/category.model';

describe('CategoryService', () => {
  let service: CategoryService;
  let mockRepository: jasmine.SpyObj<CategoryRepository>;

  const olderCategory: Category = { id: '1', title: 'Casa', createdAt: '2026-01-01T00:00:00.000Z' };
  const newerCategory: Category = { id: '2', title: 'Trabajo', createdAt: '2026-02-01T00:00:00.000Z' };

  beforeEach(() => {
    mockRepository = jasmine.createSpyObj<CategoryRepository>('CategoryRepository', ['findAll']);

    TestBed.configureTestingModule({
      providers: [{ provide: CATEGORY_REPOSITORY, useValue: mockRepository }],
    });
    service = TestBed.inject(CategoryService);
  });

  it('should start with an empty list', () => {
    expect(service.categories()).toEqual([]);
  });

  it('should load the categories from the repository', () => {
    mockRepository.findAll.and.returnValue([olderCategory]);

    service.load();

    expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    expect(service.categories()).toEqual([olderCategory]);
  });

  it('should sort the categories from newest to oldest', () => {
    mockRepository.findAll.and.returnValue([olderCategory, newerCategory]);

    service.load();

    expect(service.categories().map(({ id }) => id)).toEqual(['2', '1']);
  });

  it('should keep an empty list when the repository has no categories', () => {
    mockRepository.findAll.and.returnValue([]);

    service.load();

    expect(service.categories()).toEqual([]);
  });
});
