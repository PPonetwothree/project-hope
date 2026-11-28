/**
 * PROJECT HOPE has no URLs to navigate between — everything happens on one page so it works offline
 * and nothing about the player's activity ends up in an address bar or browser history.
 * "Routes" are therefore just the top-level screens.
 */
export const SCREENS = ['loading', 'menu', 'character', 'game'] as const;
export type Screen = (typeof SCREENS)[number];

export const SCREEN_TITLES: Record<Screen, string> = {
  loading: 'Loading',
  menu: 'Main menu',
  character: 'Create your character',
  game: 'Exploring',
};
