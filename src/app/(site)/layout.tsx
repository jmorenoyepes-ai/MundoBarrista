import { Inter } from 'next/font/google';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';

const inter = Inter({ subsets: ['latin'] });

// Layout del sitio actual (diseño v1). Se reemplaza fase a fase con el rediseño v2.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${inter.className} min-h-screen bg-main text-gray-100 flex flex-col`}>
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
