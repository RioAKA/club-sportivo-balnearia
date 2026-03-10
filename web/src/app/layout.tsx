import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: {
    template: '%s | Club Sportivo Balnearia',
    default: 'Club Sportivo Balnearia — El club de todos',
  },
  description:
    'Sitio oficial del Club Sportivo Balnearia. Noticias, resultados y toda la actualidad de Fútbol, Básquet, Vóley, Patín y Pádel.',
  keywords: ['Club Sportivo Balnearia', 'fútbol', 'básquet', 'vóley', 'patín', 'pádel', 'Balnearia'],
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    siteName: 'Club Sportivo Balnearia',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <Navbar />
        <main style={{ minHeight: 'calc(100vh - 70px)' }}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
