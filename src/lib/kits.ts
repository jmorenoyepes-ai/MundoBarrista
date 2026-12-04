import type { Team } from '@/types/football';
import { contrastRatio, inkOn } from './club-colors';

export interface Kit {
  body: string;
  /** Rayas verticales sobre el cuerpo */
  stripes?: string;
  sleeves: string;
  trim: string;
  /** Color del número y el nombre en la espalda */
  number: string;
}

// Camisetas de local con un rasgo reconocible. El resto usa color principal + secundario.
const OVERRIDES: Record<string, Partial<Kit>> = {
  'atletico-nacional': { body: '#00843D', stripes: '#FFFFFF', sleeves: '#00843D', trim: '#FFFFFF', number: '#FFFFFF' },
  junior: { body: '#C8102E', stripes: '#FFFFFF', sleeves: '#C8102E', trim: '#0B2A6F', number: '#0B2A6F' },
  'independiente-santa-fe': { sleeves: '#FFFFFF', trim: '#FFFFFF', number: '#FFFFFF' },
  'once-caldas': { body: '#FFFFFF', sleeves: '#FFFFFF', trim: '#111111', number: '#111111' },
};

export function kitOf(team: Team): Kit {
  const body = team.primaryColor;
  const trim = team.secondaryColor;
  const number = contrastRatio(trim, body) >= 3 ? trim : inkOn(body);
  return { body, sleeves: body, trim, number, ...OVERRIDES[team.slug] };
}
