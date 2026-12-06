/**
 * Per-airline themes (fictional airlines for the demo).
 * Each airline overrides only the brand tokens; layout and components stay shared.
 * This is the "same kit, many tenants" pattern: one starter kit, one theme file per airline.
 */
export interface AirlineTheme {
  id: string;
  name: string;
  shortCode: string;
  tagline: string;
  brand: string;
  brandInk: string;
  accent: string;
}

export const airlines: Record<string, AirlineTheme> = {
  aurora: {
    id: 'aurora',
    name: 'Aurora Air',
    shortCode: 'AU',
    tagline: 'Welcome aboard',
    brand: '#0F5C63',
    brandInk: '#FFFFFF',
    accent: '#E0A040',
  },
  meridian: {
    id: 'meridian',
    name: 'Meridian Airways',
    shortCode: 'MA',
    tagline: 'Good to have you with us',
    brand: '#6E1E2B',
    brandInk: '#FFF8F0',
    accent: '#C9A96E',
  },
};

export function getAirline(id: string | undefined): AirlineTheme {
  return (id && airlines[id]) || airlines.aurora;
}

/** Writes the airline's brand tokens onto :root. */
export function applyAirlineTheme(theme: AirlineTheme) {
  const root = document.documentElement.style;
  root.setProperty('--cx-brand', theme.brand);
  root.setProperty('--cx-brand-ink', theme.brandInk);
  root.setProperty('--cx-accent', theme.accent);
  document.title = `${theme.name} | Converix`;
}
