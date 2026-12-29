'use client';

import { useState } from 'react';
import { ChevronLeft, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getDscrLabel, runSensitivitySimulation } from '@/lib/agent/finance';
import type { UnitEconomics } from '@/lib/agent/types';
import { formatINR } from '../constants';

interface SimulatorTabProps {
  economics: UnitEconomics;
  onBackToSummary: () => void;
}

export function SimulatorTab({ economics, onBackToSummary }: SimulatorTabProps) {
  const [volumePct, setVolumePct] = useState(100);
  const [pricePct, setPricePct] = useState(0);
  const [costInflationPct, setCostInflationPct] = useState(0);

  const outcome = runSensitivitySimulation(economics, {
    volumeMultiplierPct: volumePct,
    priceChangePct: pricePct,
    costInflationPct,
  });

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-amber-200/80 shadow-xs space-y-8 animate-in fade-in-50 duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Exact Sensitivity &amp; Solvency Stress Simulator
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Uses exact fixed OpEx ({formatINR(economics.fixedOpex)}/mo) and EMI ({formatINR(economics.monthlyEmi)}/mo for {economics.tenureYears}Y tenure)
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setVolumePct(100);
            setPricePct(0);
            setCostInflationPct(0);
          }}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer shrink-0"
        >
          Reset Sliders
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
              <span>Daily Sales Volume</span>
              <span className="font-mono text-amber-700 font-bold">
                {volumePct}% ({outcome.simDailyUnits} units/day)
              </span>
            </div>
            <input
              type="range"
              min={40}
              max={180}
              step={5}
              value={volumePct}
              onChange={(e) => setVolumePct(Number(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
              <span>Selling Price ({economics.itemUnitName})</span>
              <span className="font-mono text-amber-700 font-bold">
                {pricePct >= 0 ? `+${pricePct}%` : `${pricePct}%`} (₹{outcome.simUnitPrice})
              </span>
            </div>
            <input
              type="range"
              min={-30}
              max={40}
              step={5}
              value={pricePct}
              onChange={(e) => setPricePct(Number(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
              <span>Raw Material / Variable Cost Inflation</span>
              <span className="font-mono text-amber-700 font-bold">
                +{costInflationPct}% (₹{outcome.simUnitCost}/unit)
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              step={5}
              value={costInflationPct}
              onChange={(e) => setCostInflationPct(Number(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200 flex flex-col justify-between space-y-4">
          <div className="space-y-3.5">
            <div className="text-xs font-bold uppercase text-slate-500 tracking-wider">
              Simulated Monthly Outcome
            </div>
            <div>
              <div className="text-xs text-slate-500">Monthly Revenue</div>
              <div className="text-base font-bold font-mono text-slate-900">
                {formatINR(outcome.simMonthlyRevenue)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Net Monthly Profit (after EMI)</div>
              <div
                className={`text-2xl font-extrabold font-mono ${
                  outcome.simNetProfit >= 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {outcome.simNetProfit >= 0 ? '+' : '-'}
                {formatINR(Math.abs(outcome.simNetProfit))}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Break-Even Units / Day</div>
              <div className="text-lg font-bold font-mono text-slate-900">
                {outcome.simBreakEvenDailyUnits !== null
                  ? `${outcome.simBreakEvenDailyUnits} / day`
                  : 'Infeasible (price ≤ cost)'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Stress DSCR</div>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <span
                  className={`text-xl font-bold font-mono ${
                    outcome.simDscr >= 1.25
                      ? 'text-emerald-700'
                      : outcome.simDscr >= 1.0
                      ? 'text-amber-700'
                      : 'text-red-700'
                  }`}
                >
                  {outcome.simDscr}x
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                  {getDscrLabel(outcome.simDscrStatus)}
                </span>
              </div>
            </div>
          </div>

          <div className="text-[11px] bg-white p-3 rounded-xl border border-slate-200 leading-relaxed">
            {outcome.simDscr >= 1.25 ? (
              <span className="text-emerald-800 font-medium">
                ✓ Covers bank EMI with healthy buffer under these stress assumptions.
              </span>
            ) : (
              <span className="text-red-800 font-medium">
                ⚠ Below the 1.25x underwriting threshold — adjust price, volume, or loan tenure.
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Button
          variant="outline"
          onClick={onBackToSummary}
          className="w-full sm:w-auto bg-white border-slate-300 text-slate-700 text-xs font-semibold"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Capital Summary
        </Button>
        <Button
          onClick={() => window.print()}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-6 py-3 rounded-xl shadow-md flex items-center justify-center space-x-2"
        >
          <Printer className="h-4 w-4" />
          <span>Print Full Bank-Ready DPR (All Sections)</span>
        </Button>
      </div>
    </div>
  );
}
