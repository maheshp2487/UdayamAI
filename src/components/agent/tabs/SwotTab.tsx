'use client';

import {
  AlertCircle,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import type { AgentResult } from '@/lib/agent/types';

interface SwotTabProps {
  result: AgentResult;
}

export function SwotTab({ result }: SwotTabProps) {
  const { t } = useLanguage();
  const { market, swot } = result;

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-amber-200/80 shadow-xs space-y-8 animate-in fade-in-50 duration-200">
      <div className="border-b border-slate-200 pb-4">
        <div className="text-[11px] font-mono font-bold text-amber-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-700" />
          <span>Hyper-Local Market Intelligence &amp; Strategic SWOT</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Market Catchment, Pricing &amp; SWOT Analysis
        </h3>
      </div>

      {/* Live Agent 1 Hyper-Local Market Reach & Pricing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-amber-600" />
              Market Reach &amp; Target Buyers
            </h4>
            <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-[11px] font-bold">
              {market.competitiveSaturation} Competition
            </span>
          </div>
          <p className="text-slate-700 leading-relaxed">{market.targetAudience}</p>
          <div className="grid grid-cols-2 gap-2 pt-1 font-mono">
            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
              <div className="text-[10px] font-sans text-slate-500">Radius</div>
              <strong>
                {market.marketReach.immediateRadiusKm}–{market.marketReach.extendedRadiusKm} km
              </strong>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
              <div className="text-[10px] font-sans text-slate-500">Catchment</div>
              <strong className="font-sans text-[11px]">{market.marketReach.estimatedHouseholds}</strong>
            </div>
          </div>
          <div className="pt-1">
            <span className="font-semibold text-slate-800">Channels: </span>
            <span className="text-slate-600">{market.marketReach.distributionChannels.join(' • ')}</span>
          </div>
          <div>
            <span className="font-semibold text-slate-800">Competitors: </span>
            <span className="text-slate-600">{market.competitorInsights}</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-amber-50/40 border border-amber-200 space-y-3 text-xs">
          <h4 className="font-bold text-amber-950">Pricing Strategy &amp; Regional Advantage</h4>
          <div className="grid grid-cols-3 gap-2 font-mono">
            <div className="p-2.5 rounded-xl bg-white border border-amber-200">
              <div className="text-[10px] font-sans text-slate-500">Entry</div>
              <strong className="text-slate-900">{market.pricingStrategy.entryPrice}</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-amber-200">
              <div className="text-[10px] font-sans text-slate-500">Range</div>
              <strong className="text-amber-800 font-sans text-[11px]">{market.pricingStrategy.suggestedRange}</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-amber-200">
              <div className="text-[10px] font-sans text-slate-500">Premium</div>
              <strong className="text-slate-900">{market.pricingStrategy.premiumPrice}</strong>
            </div>
          </div>
          <p className="text-slate-700 leading-relaxed">{market.pricingStrategy.reasoning}</p>
          <p className="text-slate-700 leading-relaxed">
            <strong className="text-amber-950">Local Edge: </strong>
            {market.regionalAdvantage}
          </p>
        </div>
      </div>

      {/* 4-Quadrant Live AI SWOT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-6 rounded-2xl bg-emerald-50/60 border-2 border-emerald-200/90 space-y-3">
          <div className="flex items-center space-x-2.5 pb-2 border-b border-emerald-200">
            <div className="h-8 w-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <h4 className="font-extrabold text-sm text-emerald-950">{t.swotStrengths}</h4>
          </div>
          <ul className="space-y-2 text-xs text-slate-800">
            {swot.strengths.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-amber-50/60 border-2 border-amber-200/90 space-y-3">
          <div className="flex items-center space-x-2.5 pb-2 border-b border-amber-200">
            <div className="h-8 w-8 rounded-xl bg-amber-600 text-white flex items-center justify-center">
              <AlertCircle className="h-4 w-4" />
            </div>
            <h4 className="font-extrabold text-sm text-amber-950">{t.swotWeaknesses}</h4>
          </div>
          <ul className="space-y-2 text-xs text-slate-800">
            {swot.weaknesses.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-sky-50/60 border-2 border-sky-200/90 space-y-3">
          <div className="flex items-center space-x-2.5 pb-2 border-b border-sky-200">
            <div className="h-8 w-8 rounded-xl bg-sky-600 text-white flex items-center justify-center">
              <TrendingUp className="h-4 w-4" />
            </div>
            <h4 className="font-extrabold text-sm text-sky-950">{t.swotOpportunities}</h4>
          </div>
          <ul className="space-y-2 text-xs text-slate-800">
            {swot.opportunities.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-600 mt-1.5 shrink-0" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-rose-50/60 border-2 border-rose-200/90 space-y-3">
          <div className="flex items-center space-x-2.5 pb-2 border-b border-rose-200">
            <div className="h-8 w-8 rounded-xl bg-rose-600 text-white flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <h4 className="font-extrabold text-sm text-rose-950">{t.swotThreats}</h4>
          </div>
          <ul className="space-y-2 text-xs text-slate-800">
            {swot.threats.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-600 mt-1.5 shrink-0" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Risk & Mitigation Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-red-50/40 border border-red-200 space-y-2">
          <h4 className="font-bold text-red-900">Key Local Risks</h4>
          <ul className="space-y-1.5 text-slate-700 list-disc list-inside">
            {market.criticalRisks.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-200 space-y-2">
          <h4 className="font-bold text-emerald-900">Recommended Mitigations</h4>
          <ul className="space-y-1.5 text-slate-700 list-disc list-inside">
            {market.mitigationStrategies.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
