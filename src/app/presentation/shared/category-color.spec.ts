import { categoryColor } from './category-color';

describe('categoryColor', () => {
  it('should return the same color for the same id', () => {
    expect(categoryColor('c1')).toBe(categoryColor('c1'));
  });

  it('should return different colors for different ids', () => {
    expect(categoryColor('c1')).not.toBe(categoryColor('c2'));
  });

  it('should return a hexadecimal color', () => {
    expect(categoryColor('3f2b8c1e-9a4d-4e7a-b2c1-7d5e6f8a9b0c')).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('should return a color when the id is empty', () => {
    expect(categoryColor('')).toMatch(/^#[0-9a-f]{6}$/);
  });
});
