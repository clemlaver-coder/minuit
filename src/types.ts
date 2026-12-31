export type Category = 'anniversaire' | 'vacances' | 'autre';

export interface MomentEvent {
  id: string;
  title: string;
  category: Category;
  /** Date et heure de l'événement, en millisecondes depuis l'époque Unix. */
  target: number;
}

export interface EventDraft {
  title: string;
  category: Category;
  target: number;
}

export type MomentFilter = 'upcoming' | 'past';
