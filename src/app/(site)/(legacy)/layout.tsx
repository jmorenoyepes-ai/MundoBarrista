import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

// Páginas del diseño v1 (Dark Stadium) que aún no se han rediseñado.
// Conservan su fondo y tipografía para seguir siendo legibles dentro de la
// estructura nueva. Cada fase saca una de aquí: inicio (F3), partido (F4), tablas (F5).
export default function LegacyLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${inter.className} bg-main pb-6 text-gray-100`}>{children}</div>;
}
