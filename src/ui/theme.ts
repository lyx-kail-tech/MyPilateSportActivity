import { useColorScheme } from 'react-native';

/** Couleurs de la marque Axis (logo B : silhouette en « A »). */
export const Brand = {
  navy: '#2E3A6E',
  gold: '#F2C14E',
};

const light = {
  background: '#F7F7FA',
  surface: '#FFFFFF',
  surfaceMuted: '#ECEDF3',
  text: '#1B1F33',
  textSecondary: '#5A5F75',
  border: '#D9DBE5',
  primary: Brand.navy,
  onPrimary: '#FFFFFF',
  accent: Brand.gold,
  danger: '#B3261E',
  figure: Brand.navy,
  mat: '#D9DBE5',
};

const dark: typeof light = {
  background: '#0F1220',
  surface: '#1A1E31',
  surfaceMuted: '#252A42',
  text: '#ECEEF7',
  textSecondary: '#A9AEC6',
  border: '#343A57',
  primary: '#9AA8F0',
  onPrimary: '#0F1220',
  accent: Brand.gold,
  danger: '#F2B8B5',
  figure: '#C9D0F5',
  mat: '#343A57',
};

export type Palette = typeof light;
export const Palettes = { light, dark } as const;

export const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const Radius = { sm: 8, md: 12, lg: 20, pill: 999 } as const;

export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}
