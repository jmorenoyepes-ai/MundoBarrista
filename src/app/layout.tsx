import type { Metadata, Viewport } from 'next';
import { Barlow, Big_Shoulders_Display } from 'next/font/google';
import './globals.css';

const display = Big_Shoulders_Display({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const sans = Barlow({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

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

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#efebe3' },
    { media: '(prefers-color-scheme: dark)', color: '#121110' },
  ],
};

// Aplica el tema guardado (o el del sistema) antes del primer pintado.
const themeScript = `(function(){try{var q=new URLSearchParams(location.search).get('tema');var t=q==='claro'?'light':q==='oscuro'?'dark':localStorage.getItem('mb-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t;var c=t==='dark'?'#121110':'#efebe3';document.querySelectorAll('meta[name=theme-color]').forEach(function(m){m.setAttribute('content',c)})}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
