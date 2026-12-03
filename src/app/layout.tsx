import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MundoBarrista — Fútbol Colombiano en Vivo | Liga BetPlay Dimayor',
  description:
    'Marcadores en vivo, alineaciones, estadísticas minuto a minuto, tabla de posiciones, reclasificación y promedio de descenso de la Liga BetPlay Dimayor.',
  keywords: [
    'Liga BetPlay',
    'fútbol colombiano',
    'marcadores en vivo',
    'tabla de posiciones',
    'descenso',
    'MundoBarrista',
    'FPC',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
