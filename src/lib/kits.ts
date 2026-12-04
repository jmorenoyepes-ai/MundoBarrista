import type { Team } from '@/types/football';
import { contrastRatio, inkOn } from './club-colors';

export interface Kit {
  body: string;
  /** Rayas verticales sobre el cuerpo */
  stripes?: string;
  /** Cuadros (ajedrezado) sobre el cuerpo */
  checks?: string;
  /** Franja horizontal en el pecho */
  band?: string;
  sleeves: string;
  trim: string;
  /** Color del número y el nombre en la espalda */
  number: string;
}

// Camiseta local 2026 de cada club, tomada de las fichas de uniforme de Wikipedia.
// Solo se anota lo que no sale de color principal + secundario.
const OVERRIDES: Record<string, Partial<Kit>> = {
  'atletico-nacional': { stripes: '#FFFFFF', trim: '#FFFFFF', number: '#FFFFFF' },
  junior: { stripes: '#FFFFFF', trim: '#0B2A6F', number: '#0B2A6F' },
  'cucuta-deportivo': { stripes: '#111111', trim: '#111111', number: '#FFFFFF' },
  'deportivo-pereira': { stripes: '#E50811', trim: '#E50811', number: '#111111' },
  'boyaca-chico': { checks: '#121A33', trim: '#121A33', number: '#FFFFFF' },
  'independiente-medellin': { sleeves: '#02376A', number: '#FFFFFF' },
  'independiente-santa-fe': { sleeves: '#FFFFFF', trim: '#FFFFFF', number: '#FFFFFF' },
  'deportivo-pasto': { sleeves: '#FFD100', trim: '#1E2F7A', number: '#FFFFFF' },
  'internacional-de-bogota': { band: '#151515', trim: '#C9A646', number: '#151515' },
  llaneros: { trim: '#B8913A', number: '#111111' },
  'once-caldas': { trim: '#151515', number: '#151515' },
  'fortaleza-ceif': { trim: '#2B2F5E', number: '#2B2F5E' },
  'aguilas-doradas': { trim: '#111111', number: '#111111' },
  'atletico-bucaramanga': { trim: '#0B6B3A', number: '#0B6B3A' },
};

export function kitOf(team: Team): Kit {
  const body = team.primaryColor;
  const trim = team.secondaryColor;
  const number = contrastRatio(trim, body) >= 3 ? trim : inkOn(body);
  return { body, sleeves: body, trim, number, ...OVERRIDES[team.slug] };
}

/** Estampado de tela para el trapo del club (rayas, cuadros o franja), o nada si es liso. */
export function trapoPattern(team: Team): string | undefined {
  const kit = kitOf(team);
  if (kit.stripes) {
    return `repeating-linear-gradient(90deg, transparent 0 22px, ${kit.stripes} 22px 44px)`;
  }
  if (kit.checks) {
    return `conic-gradient(${kit.checks} 25%, transparent 0 50%, ${kit.checks} 0 75%, transparent 0) 0 0 / 30px 30px`;
  }
  if (kit.band) {
    // franja en el tercio superior, con filetes del color de los bordes
    return `linear-gradient(transparent 0 26%, ${kit.trim} 26% 28%, ${kit.band} 28% 40%, ${kit.trim} 40% 42%, transparent 42%)`;
  }
  return undefined;
}
