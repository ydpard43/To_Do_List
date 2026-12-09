import { matchesText } from './text-search';

describe('matchesText', () => {
  it('should match any text when the search is empty', () => {
    expect(matchesText('Preparar reunión', '')).toBeTrue();
  });

  it('should match any text when the search only has spaces', () => {
    expect(matchesText('Preparar reunión', '   ')).toBeTrue();
  });

  it('should match by part of the text', () => {
    expect(matchesText('Preparar reunión', 'prepar')).toBeTrue();
  });

  it('should ignore uppercase letters', () => {
    expect(matchesText('Preparar reunión', 'PREPARAR')).toBeTrue();
  });

  it('should ignore accents in the text', () => {
    expect(matchesText('Preparar reunión', 'reunion')).toBeTrue();
  });

  it('should ignore accents in the search', () => {
    expect(matchesText('Comprar pan', 'cómprar')).toBeTrue();
  });

  it('should ignore spaces around the search', () => {
    expect(matchesText('Preparar reunión', '  reunión  ')).toBeTrue();
  });

  it('should not match when the text does not contain the search', () => {
    expect(matchesText('Preparar reunión', 'casa')).toBeFalse();
  });
});
