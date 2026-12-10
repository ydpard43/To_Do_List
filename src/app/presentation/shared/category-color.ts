const CATEGORY_COLORS = ['#2563eb', '#7c3aed', '#059669', '#b45309', '#db2777', '#0d9488', '#dc2626'];

export const categoryColor = (id: string): string => {
  const hash = Array.from(id).reduce((total, char) => total + char.charCodeAt(0), 0);
  return CATEGORY_COLORS[hash % CATEGORY_COLORS.length];
};
