'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Globe, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/ui/Logo';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const navLinks = [
    { href: '/agent', label: t.navFeasibility },
    { href: '/readiness', label: t.navReadiness },
    { href: '/dashboard', label: t.navSaved },
    { href: '/methodology', label: t.navMethodology },
    { href: '/about', label: t.navAbout },
  ];

  const tagline =
    language === 'hi'
      ? 'विचार से बैंक-तैयार योजना'
      : language === 'ta'
      ? 'யோசனை முதல் திட்ட அறிக்கை வரை'
      : 'Ideas to Bank-Ready Plans';

  return (
    <header className="print:hidden sticky top-0 z-50 w-full border-b border-amber-200/80 bg-white/95 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-3 sm:px-6 gap-2 min-w-0">
        <Link href="/" className="group inline-flex items-center min-w-0 shrink-0">
          <Logo size="md" contained={true} tagline={tagline} />
        </Link>

        {/* Show inline nav only at xl+ so Hindi/Tamil labels never overlap header controls */}
        <nav className="hidden xl:flex items-center gap-1 min-w-0 flex-1 justify-center px-2">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all text-center leading-tight max-w-[160px] truncate ${
                  isActive
                    ? 'bg-amber-50 text-amber-900 border border-amber-300 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
                title={link.label}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            className="flex items-center bg-slate-100/90 p-1 rounded-lg border border-slate-200 text-[11px] sm:text-xs font-semibold shrink-0"
            role="group"
            aria-label="Language selector"
          >
            <Globe className="h-3.5 w-3.5 text-amber-700 ml-1 mr-0.5 hidden sm:inline shrink-0" />
            {(['en', 'hi', 'ta'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLanguage(code)}
                className={`px-1.5 sm:px-2 py-0.5 rounded transition-all cursor-pointer whitespace-nowrap ${
                  language === code
                    ? code === 'en'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'bg-amber-600 text-white shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                aria-pressed={language === code}
              >
                {code === 'en' ? 'EN' : code === 'hi' ? 'हिं' : 'தமி'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 shrink-0"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-amber-200/80 bg-white px-4 py-4 space-y-2 shadow-lg animate-in slide-in-from-top duration-150">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={`mobile-${link.href}`}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-semibold transition-all break-words ${
                  isActive
                    ? 'bg-amber-50 text-amber-900 border border-amber-300'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-2">
            <Link
              href="/agent"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full block"
            >
              <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs py-2.5 rounded-lg shadow-sm flex items-center justify-center">
                <span>{t.btnAppraise}</span>
                <ArrowUpRight className="h-4 w-4 ml-1.5 shrink-0" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
