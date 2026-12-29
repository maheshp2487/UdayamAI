import Link from 'next/link';
import { ArrowUpRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

export function Footer() {
  return (
    <footer className="print:hidden border-t border-amber-200/80 bg-slate-50 text-slate-600">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-5">
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="inline-block group">
              <Logo size="sm" contained={true} showTagline={false} />
            </Link>
            <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
              Helping rural and semi-urban entrepreneurs turn raw business ideas and savings into transparent, bank-ready project plans aligned with PMEGP, MUDRA, PM SVANidhi, and concessional 10/90 lending.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono bg-white border border-slate-200 text-slate-700 shadow-2xs">
                <ShieldCheck className="h-3 w-3 mr-1 text-emerald-600" />
                Live Multi-Agent AI
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono bg-white border border-slate-200 text-slate-700 shadow-2xs">
                <CheckCircle2 className="h-3 w-3 mr-1 text-amber-700" />
                Deterministic Financial Math
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-xs text-slate-900 mb-3 tracking-wider uppercase">
              Platform Tools
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/agent" className="hover:text-amber-700 transition-colors flex items-center">
                  Business Plan Maker
                  <ArrowUpRight className="h-3 w-3 ml-1 opacity-70" />
                </Link>
              </li>
              <li>
                <Link href="/readiness" className="hover:text-amber-700 transition-colors">
                  Journey Readiness (AHP)
                </Link>
              </li>
              <li>
                <Link href="/business-ideas" className="hover:text-amber-700 transition-colors">
                  Custom Idea Launcher
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-amber-700 transition-colors">
                  My Saved Plans
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-xs text-slate-900 mb-3 tracking-wider uppercase">
              Schemes Structured
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>PMEGP (15%–35% Back-Ended Subsidy)</li>
              <li>MUDRA (Shishu / Kishor / Tarun)</li>
              <li>PM SVANidhi (Micro Street Vendors)</li>
              <li>CGTMSE (Credit Guarantee Cover)</li>
              <li>Concessional 10/90 (Micro &amp; Term Loan)</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-xs text-slate-900 mb-3 tracking-wider uppercase">
              Governance &amp; Support
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/methodology" className="hover:text-amber-700 transition-colors">
                  Methodology &amp; Formulas
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-amber-700 transition-colors">
                  About UdayamAI
                </Link>
              </li>
              <li>
                <Link href="/feedback" className="hover:text-amber-700 transition-colors">
                  Submit Feedback
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-amber-700 transition-colors">
                  System Status &amp; Self-Tests
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 text-center text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} UdayamAI. Open Digital MSME Advisory Platform.</span>
          <span className="font-mono text-[11px]">
            Estimates are advisory — verify final quotes &amp; terms with your lending bank.
          </span>
        </div>
      </div>
    </footer>
  );
}
