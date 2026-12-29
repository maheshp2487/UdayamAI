import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { GlobalCopilot } from '@/components/ui/GlobalCopilot';
import { LanguageProvider } from '@/lib/i18n/LanguageContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'UdayamAI — Hyper-Local Business Advisory & Credit Appraisal',
  description:
    'Multi-agent techno-economic project appraisal, deterministic 10/90 & PMEGP/MUDRA financial structuring, and AHP Journey Readiness for Indian micro-entrepreneurs.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans min-h-screen w-full overflow-x-clip flex flex-col bg-white text-slate-900 antialiased selection:bg-amber-500 selection:text-slate-950">
        <LanguageProvider>
          <Header />
          <main className="flex-1 flex flex-col w-full min-w-0">{children}</main>
          <Footer />
          <GlobalCopilot />
        </LanguageProvider>
      </body>
    </html>
  );
}
