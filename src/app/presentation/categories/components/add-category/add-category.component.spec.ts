import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';

import { AddCategoryComponent } from './add-category.component';

import { CategoryService } from '@app/application/services/category.service';

describe('AddCategoryComponent', () => {
  let component: AddCategoryComponent;
  let fixture: ComponentFixture<AddCategoryComponent>;
  let mockCategoryService: jasmine.SpyObj<CategoryService>;
  let mockModalController: jasmine.SpyObj<ModalController>;

  beforeEach(async () => {
    mockCategoryService = jasmine.createSpyObj<CategoryService>('CategoryService', ['add']);
    mockModalController = jasmine.createSpyObj<ModalController>('ModalController', ['dismiss']);
    mockModalController.dismiss.and.resolveTo(true);

    await TestBed.configureTestingModule({
      imports: [AddCategoryComponent],
      providers: [
        { provide: CategoryService, useValue: mockCategoryService },
        { provide: ModalController, useValue: mockModalController },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should start with an empty title', () => {
    expect(component.title()).toBe('');
  });

  it('should not allow saving when the title is empty', () => {
    component.title.set('');

    expect(component.canSave()).toBeFalse();
  });

  it('should not allow saving when the title only has spaces', () => {
    component.title.set('   ');

    expect(component.canSave()).toBeFalse();
  });

  it('should allow saving when the title has text', () => {
    component.title.set('Casa');

    expect(component.canSave()).toBeTrue();
  });

  it('should add the category and close the modal', async () => {
    component.title.set('Casa');

    await component.save();

    expect(mockCategoryService.add).toHaveBeenCalledWith('Casa');
    expect(mockModalController.dismiss).toHaveBeenCalled();
  });

  it('should not add the category nor close the modal when the title is empty', async () => {
    component.title.set('   ');

    await component.save();

    expect(mockCategoryService.add).not.toHaveBeenCalled();
    expect(mockModalController.dismiss).not.toHaveBeenCalled();
  });

  it('should close the modal without adding a category', async () => {
    await component.close();

    expect(mockModalController.dismiss).toHaveBeenCalled();
    expect(mockCategoryService.add).not.toHaveBeenCalled();
  });
});
