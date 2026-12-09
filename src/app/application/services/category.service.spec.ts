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
    mockRepository = jasmine.createSpyObj<CategoryRepository>('CategoryRepository', ['findAll', 'save', 'delete']);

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

  it('should save a new category in the repository', () => {
    service.add('Casa');

    const [category] = mockRepository.save.calls.mostRecent().args;
    expect(category.title).toBe('Casa');
    expect(category.id).toBeTruthy();
    expect(category.createdAt).toBeTruthy();
  });

  it('should add the new category at the top of the list', () => {
    mockRepository.findAll.and.returnValue([olderCategory]);
    service.load();

    service.add('Personal');

    expect(service.categories().map(({ title }) => title)).toEqual(['Personal', 'Casa']);
  });

  it('should trim the title of the new category', () => {
    service.add('  Casa  ');

    expect(service.categories()[0].title).toBe('Casa');
  });

  it('should generate a different id for each category', () => {
    service.add('First');
    service.add('Second');

    const [second, first] = service.categories();
    expect(first.id).not.toBe(second.id);
  });

  it('should save the updated category in the repository', () => {
    mockRepository.findAll.and.returnValue([olderCategory]);
    service.load();

    service.update({ ...olderCategory, title: 'Hogar' });

    expect(mockRepository.save).toHaveBeenCalledOnceWith({ ...olderCategory, title: 'Hogar' });
  });

  it('should replace only the updated category in the list', () => {
    mockRepository.findAll.and.returnValue([olderCategory, newerCategory]);
    service.load();

    service.update({ ...olderCategory, title: 'Hogar' });

    expect(service.categories()).toEqual([newerCategory, { ...olderCategory, title: 'Hogar' }]);
  });

  it('should delete the category from the repository', () => {
    service.delete('1');

    expect(mockRepository.delete).toHaveBeenCalledOnceWith('1');
  });

  it('should remove only the deleted category from the list', () => {
    mockRepository.findAll.and.returnValue([olderCategory, newerCategory]);
    service.load();

    service.delete('1');

    expect(service.categories()).toEqual([newerCategory]);
  });
});
