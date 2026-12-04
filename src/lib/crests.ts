import type { Team } from '@/types/football';

// Escudos oficiales guardados en /public/crests.
// Fuentes: CDN de API-Football (17) y Wikimedia Commons (Pereira, Cúcuta, Llaneros).
const LOCAL: Record<string, string> = {
  'atletico-nacional': '/crests/atletico-nacional.png',
  millonarios: '/crests/millonarios.png',
  'america-de-cali': '/crests/america-de-cali.png',
  'deportivo-cali': '/crests/deportivo-cali.png',
  junior: '/crests/junior.png',
  'independiente-medellin': '/crests/independiente-medellin.png',
  'independiente-santa-fe': '/crests/independiente-santa-fe.png',
  'deportes-tolima': '/crests/deportes-tolima.png',
  'once-caldas': '/crests/once-caldas.png',
  'deportivo-pasto': '/crests/deportivo-pasto.png',
  'internacional-de-bogota': '/crests/internacional-de-bogota.png',
  llaneros: '/crests/llaneros.svg',
  'aguilas-doradas': '/crests/aguilas-doradas.png',
  'atletico-bucaramanga': '/crests/atletico-bucaramanga.png',
  'boyaca-chico': '/crests/boyaca-chico.png',
  'jaguares-de-cordoba': '/crests/jaguares-de-cordoba.png',
  'alianza-fc': '/crests/alianza-fc.png',
  'deportivo-pereira': '/crests/deportivo-pereira.png',
  'cucuta-deportivo': '/crests/cucuta-deportivo.png',
  'fortaleza-ceif': '/crests/fortaleza-ceif.png',
};

/** Escudo local si lo tenemos; si no, el que trae la API. */
export function crestSrc(team: Team): string | undefined {
  return LOCAL[team.slug] ?? team.logoUrl;
}
