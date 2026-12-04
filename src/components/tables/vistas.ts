// Vistas de /tablas (compartido entre servidor y cliente).
export const VISTAS = [
  { id: 'posiciones', label: 'Posiciones' },
  { id: 'reclasificacion', label: 'Reclasif.' },
  { id: 'descenso', label: 'Descenso' },
  { id: 'simulador', label: 'Simulador' },
] as const;
export type Vista = (typeof VISTAS)[number]['id'];
