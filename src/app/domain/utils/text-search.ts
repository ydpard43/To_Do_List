const normalize = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export const matchesText = (text: string, query: string): boolean => normalize(text).includes(normalize(query.trim()));
