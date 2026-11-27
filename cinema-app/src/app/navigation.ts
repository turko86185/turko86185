import { Clock, Heart, Home, Search, User, type LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Attivo solo sul percorso esatto (per la home). */
  end?: boolean;
}

/** Voci di navigazione principali, condivise da header desktop e barra inferiore mobile. */
export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Cerca', icon: Search },
  { to: '/favorites', label: 'Preferiti', icon: Heart },
  { to: '/history', label: 'Cronologia', icon: Clock },
  { to: '/profile', label: 'Profilo', icon: User },
];
