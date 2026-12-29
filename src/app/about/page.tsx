'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Building2,
  Check,
  FileSpreadsheet,
  Globe2,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export default function AboutPage() {
  const { language } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 pb-20">
      <section className="bg-white border-b border-slate-200 py-12 md:py-16">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl text-center space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
            <Building2 className="h-3.5 w-3.5 text-amber-600" />
            <span>
              {language === 'hi'
                ? 'भारतीय सूक्ष्म एवं लघु उद्यमों के लिए डिजिटल मंच'
                : language === 'ta'
                ? 'இந்திய சிறுதொழில்களுக்கான டிஜிட்டல் தளம்'
                : 'Digital Advisory Infrastructure for Indian MSMEs'}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Democratizing Transparent Project Planning for Micro-Enterprises
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            UdayamAI pairs live multi-agent AI research with deterministic financial structuring to help first-generation entrepreneurs prepare honest, bank-ready project reports.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 max-w-4xl pt-10 space-y-10">
        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-amber-200/70 shadow-xs space-y-4">
          <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">
            The Challenge
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Bridging the Bankability Gap for Rural Entrepreneurs
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            India&apos;s concessional credit schemes — PMEGP, MUDRA, PM SVANidhi, and State Channelizing Agency 10/90 schemes — unlock formal financing for first-time founders. Yet many applicants struggle because they cannot afford expensive consultants to estimate equipment quotes, structure project cost from their 5%–10% margin, or verify repayment capacity before visiting a bank branch.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-amber-200/70 shadow-xs space-y-2.5">
            <div className="h-9 w-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Live Multi-Agent DPRs</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Three specialist Google Gemini agents (with Zod schema validation and multi-model failover) evaluate market catchment, itemized machinery, risks, SWOT, and milestones live for every request.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-emerald-200/70 shadow-xs space-y-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Audited Financial Math</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Deterministic calculators enforce exact 100% Means of Finance reconciliation, reducing-balance EMIs, DSCR, 10/90 quarterly amortization, and AHP Journey Readiness.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-amber-200/70 shadow-xs space-y-2.5">
            <div className="h-9 w-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Globe2 className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Multilingual Access</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Full English, Hindi (हिन्दी), and Tamil (தமிழ்) support across navigation, questionnaires, live AI reports, and the context-aware assistant.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-amber-200/70 shadow-xs space-y-4">
          <div className="flex items-center space-x-2">
            <Award className="h-5 w-5 text-emerald-600" />
            <h3 className="text-lg font-bold text-slate-900">Privacy &amp; Engineering Commitments</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs text-slate-700">
            <div className="flex items-start space-x-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <p>
                <strong className="text-slate-900">Transparent Calculations:</strong> Every financial metric, ratio, and loan schedule is computed directly from project inputs.
              </p>
            </div>
            <div className="flex items-start space-x-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <p>
                <strong className="text-slate-900">Privacy First:</strong> Saved DPR archives stay locally in your browser; no Aadhaar or PAN data is collected.
              </p>
            </div>
            <div className="flex items-start space-x-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <p>
                <strong className="text-slate-900">Clear Error States:</strong> Service unavailability is reported directly with retry options instead of placeholder text.
              </p>
            </div>
            <div className="flex items-start space-x-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <p>
                <strong className="text-slate-900">Full Print Export:</strong> Print or save to PDF directly from the Feasibility Studio to share with your bank branch.
              </p>
            </div>
          </div>
        </div>

        <div className="p-8 rounded-2xl bg-white border border-amber-200/80 shadow-xs text-center space-y-4">
          <h3 className="text-xl font-bold text-slate-900">Ready to appraise your enterprise?</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Answer 5 quick questions and watch the live multi-agent pipeline structure your plan.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link href="/agent">
              <Button className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs px-6 py-3 rounded-xl shadow-xs">
                Start Live Appraisal <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </Link>
            <Link href="/feedback">
              <Button variant="outline" className="border-slate-300 text-slate-700 text-xs font-semibold px-5 py-3 rounded-xl">
                Share Feedback
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
