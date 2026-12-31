import type { Category } from './types';

export interface CategoryMeta {
  label: string;
  cardLabel: string;
  accent: string;
  soft: string;
}

export const CATEGORY_ORDER: readonly Category[] = ['anniversaire', 'vacances', 'autre'];

export const CATEGORIES: Record<Category, CategoryMeta> = {
  anniversaire: {
    label: 'Anniversaire',
    cardLabel: 'Anniversaire',
    accent: '#ff9b7c',
    soft: 'rgba(255, 139, 108, 0.14)',
  },
  vacances: {
    label: 'Vacances',
    cardLabel: 'Vacances',
    accent: '#66d8c7',
    soft: 'rgba(102, 216, 199, 0.13)',
  },
  autre: {
    label: 'Autre',
    cardLabel: 'Autre moment',
    accent: '#f3c77b',
    soft: 'rgba(243, 199, 123, 0.13)',
  },
};
