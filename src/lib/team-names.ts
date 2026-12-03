import type { Team } from '@/types/football';

// Cómo le dice la gente a cada club (para marcadores y titulares).
const POPULAR: Record<string, string> = {
  'atletico-nacional': 'Nacional',
  millonarios: 'Millonarios',
  'america-de-cali': 'América',
  'deportivo-cali': 'Cali',
  junior: 'Junior',
  'independiente-medellin': 'Medellín',
  'independiente-santa-fe': 'Santa Fe',
  'deportes-tolima': 'Tolima',
  'once-caldas': 'Once Caldas',
  'deportivo-pasto': 'Pasto',
  'internacional-de-bogota': 'Internacional',
  llaneros: 'Llaneros',
  'aguilas-doradas': 'Águilas',
  'atletico-bucaramanga': 'Bucaramanga',
  'boyaca-chico': 'Chicó',
  'jaguares-de-cordoba': 'Jaguares',
  'alianza-fc': 'Alianza',
  'deportivo-pereira': 'Pereira',
  'cucuta-deportivo': 'Cúcuta',
  'fortaleza-ceif': 'Fortaleza',
};

export function popularName(team: Team): string {
  return POPULAR[team.slug] ?? team.name;
}
