import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';

import { EditCategoryComponent } from './edit-category.component';

import { CategoryService } from '@app/application/services/category.service';
import type { Category } from '@app/domain/models/category.model';

describe('EditCategoryComponent', () => {
  let component: EditCategoryComponent;
  let fixture: ComponentFixture<EditCategoryComponent>;
  let mockCategoryService: jasmine.SpyObj<CategoryService>;
  let mockModalController: jasmine.SpyObj<ModalController>;

  const category: Category = { id: '1', title: 'Casa', createdAt: '2026-12-01T10:00:00.000Z' };

  beforeEach(async () => {
    mockCategoryService = jasmine.createSpyObj<CategoryService>('CategoryService', ['update']);
    mockModalController = jasmine.createSpyObj<ModalController>('ModalController', ['dismiss']);
    mockModalController.dismiss.and.resolveTo(true);

    await TestBed.configureTestingModule({
      imports: [EditCategoryComponent],
      providers: [
        { provide: CategoryService, useValue: mockCategoryService },
        { provide: ModalController, useValue: mockModalController },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EditCategoryComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('category', category);
    fixture.detectChanges();
  });

  it('should fill the form with the category title', () => {
    expect(component.title()).toBe('Casa');
  });

  it('should not allow saving when the title only has spaces', () => {
    component.title.set('   ');

    expect(component.canSave()).toBeFalse();
  });

  it('should update the category keeping the rest of its data and close the modal', async () => {
    component.title.set('  Hogar  ');

    await component.save();

    expect(mockCategoryService.update).toHaveBeenCalledOnceWith({ ...category, title: 'Hogar' });
    expect(mockModalController.dismiss).toHaveBeenCalled();
  });

  it('should not update the category nor close the modal when the title is empty', async () => {
    component.title.set('');

    await component.save();

    expect(mockCategoryService.update).not.toHaveBeenCalled();
    expect(mockModalController.dismiss).not.toHaveBeenCalled();
  });

  it('should close the modal without updating the category', async () => {
    await component.close();

    expect(mockModalController.dismiss).toHaveBeenCalled();
    expect(mockCategoryService.update).not.toHaveBeenCalled();
  });
});
