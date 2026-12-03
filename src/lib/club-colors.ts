// ============================================
// Colores de club: contraste de texto y choques entre local y visitante
// ============================================
import type { Team } from '@/types/football';

type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** Luminancia relativa WCAG (0 = negro, 1 = blanco). */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Texto legible sobre un fondo de color de club. */
export function inkOn(bg: string): '#ffffff' | '#111111' {
  return contrastRatio(bg, '#ffffff') >= contrastRatio(bg, '#111111') ? '#ffffff' : '#111111';
}

/** Distancia perceptual aproximada (redmean) entre dos colores. */
export function colorDistance(a: string, b: string): number {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const rm = (r1 + r2) / 2;
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db);
}

const CLASH_THRESHOLD = 150;

export interface ClubSwatch {
  bg: string;
  ink: string;
  /** El color es casi blanco o casi negro y necesita borde sobre fondos neutros. */
  needsOutline: boolean;
}

function swatch(color: string): ClubSwatch {
  const l = luminance(color);
  return { bg: color, ink: inkOn(color), needsOutline: l > 0.8 || l < 0.02 };
}

/**
 * Colores para un partido. El local siempre usa su color principal;
 * si el del visitante se parece demasiado, el visitante usa el secundario
 * (como cuando un equipo sale con la camiseta alterna).
 */
export function matchSwatches(home: Team, away: Team): { home: ClubSwatch; away: ClubSwatch; awayAlt: boolean } {
  const clash = colorDistance(home.primaryColor, away.primaryColor) < CLASH_THRESHOLD;
  const awayColor = clash ? away.secondaryColor : away.primaryColor;
  return { home: swatch(home.primaryColor), away: swatch(awayColor), awayAlt: clash };
}

export function teamSwatch(team: Team): ClubSwatch {
  return swatch(team.primaryColor);
}
