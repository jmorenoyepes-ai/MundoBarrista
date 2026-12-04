import { Footer } from '@/components/ds/Footer';
import { BottomNav, TopNav } from '@/components/ds/Nav';

// Estructura del sitio (v2 · Trapo): barra superior, contenido, footer y
// navegación inferior en el celular.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-paper text-ink">
      <a
        href="#contenido"
        className="sr-only z-[60] bg-ink px-4 py-3 font-display text-[18px] font-extrabold uppercase text-paper focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Saltar al contenido
      </a>
      <TopNav />
      <div id="contenido" className="flex-1">
        {children}
      </div>
      <Footer />
      <BottomNav />
    </div>
  );
}
