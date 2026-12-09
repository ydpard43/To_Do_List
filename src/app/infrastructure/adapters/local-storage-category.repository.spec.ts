import { CATEGORIES_STORAGE_KEY, LocalStorageCategoryRepository } from './local-storage-category.repository';

import type { Category } from '@app/domain/models/category.model';

describe('LocalStorageCategoryRepository', () => {
  let repository: LocalStorageCategoryRepository;

  const category: Category = { id: '1', title: 'Casa', createdAt: '2026-03-01T00:00:00.000Z' };

  beforeEach(() => {
    localStorage.clear();
    repository = new LocalStorageCategoryRepository();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should return an empty list when nothing is stored', () => {
    const categories = repository.findAll();

    expect(categories).toEqual([]);
  });

  it('should return the stored categories', () => {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify([category]));

    const categories = repository.findAll();

    expect(categories).toEqual([category]);
  });

  it('should return an empty list when the stored data is corrupted', () => {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, 'not-json');

    const categories = repository.findAll();

    expect(categories).toEqual([]);
  });

  it('should read from the categories storage key', () => {
    spyOn(localStorage, 'getItem').and.callThrough();

    repository.findAll();

    expect(localStorage.getItem).toHaveBeenCalledWith(CATEGORIES_STORAGE_KEY);
  });

  it('should save a new category', () => {
    repository.save(category);

    expect(repository.findAll()).toEqual([category]);
  });

  it('should keep the existing categories when saving a new one', () => {
    const otherCategory: Category = { ...category, id: '2', title: 'Trabajo' };
    repository.save(category);

    repository.save(otherCategory);

    expect(repository.findAll()).toEqual([category, otherCategory]);
  });

  it('should replace a category with the same id', () => {
    repository.save(category);

    repository.save({ ...category, title: 'Hogar' });

    expect(repository.findAll()).toEqual([{ ...category, title: 'Hogar' }]);
  });

  it('should delete the category with the given id', () => {
    const otherCategory: Category = { ...category, id: '2', title: 'Trabajo' };
    repository.save(category);
    repository.save(otherCategory);

    repository.delete('1');

    expect(repository.findAll()).toEqual([otherCategory]);
  });

  it('should keep all categories when deleting an unknown id', () => {
    repository.save(category);

    repository.delete('missing');

    expect(repository.findAll()).toEqual([category]);
  });
});
