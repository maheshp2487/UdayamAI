'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Calendar,
  Download,
  Edit3,
  FileText,
  MapPin,
  PlusCircle,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import {
  clearAllSavedAppraisals,
  loadSavedAppraisals,
  removeSavedAppraisal,
  type SavedAppraisal,
} from '@/components/agent/constants';

const subscribe = () => () => {};
const getServerTrue = () => false;
const getClientTrue = () => true;

export default function DashboardPage() {
  const router = useRouter();
  const { language } = useLanguage();
  const isClient = useSyncExternalStore(subscribe, getClientTrue, getServerTrue);
  const [refreshTick, setRefreshTick] = useState(0);

  // Force re-read from localStorage when user deletes or clears
  void refreshTick;
  const savedAppraisals: SavedAppraisal[] = isClient ? loadSavedAppraisals() : [];

  const handleDelete = (id: string) => {
    removeSavedAppraisal(id);
    setRefreshTick((t) => t + 1);
  };

  const handleClearAll = () => {
    clearAllSavedAppraisals();
    setRefreshTick((t) => t + 1);
  };

  const handleExport = (item: SavedAppraisal) => {
    const blob = new Blob([JSON.stringify(item, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.ventureName.replace(/[^a-z0-9]+/gi, '_').toLowerCase()}_dpr.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenDpr = (item: SavedAppraisal) => {
    if (item.result) {
      router.push(`/agent?savedId=${encodeURIComponent(item.id)}`);
      return;
    }
    handleModify(item);
  };

  const handleModify = (item: SavedAppraisal) => {
    const params = new URLSearchParams({
      idea: item.inputs.idea || item.ventureName,
      location: item.inputs.location || item.location,
      budget: String(item.inputs.budget || item.margin),
      scale: item.inputs.businessScale || 'Standard Small Commercial Unit',
      area: item.inputs.areaType || 'Rural',
      category: item.inputs.entrepreneurCategory || 'Women',
    });
    router.push(`/agent?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 pb-20">
      <section className="bg-white border-b border-slate-200 py-10">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 mb-2">
              <span>
                {language === 'hi'
                  ? 'सहेजी गई क्रेडिट रिपोर्ट'
                  : language === 'ta'
                  ? 'சேமிக்கப்பட்ட கடன் அறிக்கைகள்'
                  : 'Saved Credit Reports (Browser Local Storage)'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {language === 'hi'
                ? 'मेरी उद्यम परियोजना रिपोर्ट (DPR)'
                : language === 'ta'
                ? 'எனது வணிக கடன் திட்ட அறிக்கைகள்'
                : 'My Venture Appraisals & DPR Archive'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Open saved DPRs instantaneously, export JSON archives, or edit parameters and re-run live AI underwriting.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {savedAppraisals.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearAll}
                className="border-slate-300 text-slate-600 hover:text-red-700 hover:border-red-200 text-xs"
              >
                Clear All
              </Button>
            )}
            <Link href="/agent">
              <Button className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs flex items-center space-x-2">
                <PlusCircle className="h-4 w-4" />
                <span>Appraise New Venture</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 max-w-5xl pt-8">
        {!isClient ? (
          <div className="p-12 text-center text-xs text-slate-500">Loading saved appraisals...</div>
        ) : savedAppraisals.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white border border-amber-200/70 shadow-xs text-center max-w-lg mx-auto space-y-4">
            <div className="h-14 w-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mx-auto">
              <FileText className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">No Project Reports Saved Yet</h2>
              <p className="text-xs text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
                Complete a live 5-question appraisal to save Detailed Project Reports locally in your browser (zero server PII storage).
              </p>
            </div>
            <Link href="/agent">
              <Button className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-6 py-3 rounded-xl shadow-xs">
                Start Step-by-Step Appraisal
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Archived Project Reports ({savedAppraisals.length})
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedAppraisals.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-white border border-amber-200/70 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h2 className="text-base font-bold text-slate-900 leading-snug">
                        {item.ventureName}
                      </h2>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleExport(item)}
                          className="text-slate-400 hover:text-amber-700 transition-colors p-1 cursor-pointer"
                          title="Export JSON"
                          aria-label="Export JSON"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="text-slate-400 hover:text-red-600 transition-colors p-1 cursor-pointer"
                          title="Delete report"
                          aria-label="Delete report"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 text-xs text-slate-500 mb-3">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        {item.location}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        {new Date(item.timestamp).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-amber-50/40 border border-amber-100 text-xs font-mono">
                      <div>
                        <div className="text-[10px] text-slate-500 font-sans">CapEx</div>
                        <div className="font-bold text-slate-900 mt-0.5">
                          ₹{(item.capex / 100000).toFixed(2)}L
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-amber-900 font-sans font-medium">Margin</div>
                        <div className="font-bold text-amber-800 mt-0.5">
                          ₹{(item.margin / 100000).toFixed(2)}L
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-emerald-800 font-sans font-medium">Subsidy</div>
                        <div className="font-bold text-emerald-700 mt-0.5">
                          {item.subsidyPercent}%
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                    <div
                      className={`flex items-center space-x-1.5 text-xs font-semibold ${
                        item.dscr >= 1.25 ? 'text-emerald-800' : 'text-red-700'
                      }`}
                    >
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>DSCR: {item.dscr}x</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleModify(item)}
                        className="bg-white border-amber-200 text-amber-950 hover:bg-amber-50 text-xs h-8 px-2.5 rounded-lg"
                      >
                        <Edit3 className="h-3.5 w-3.5 mr-1 text-amber-700" />
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        onClick={() => handleOpenDpr(item)}
                        className="bg-amber-600 hover:bg-amber-700 text-white text-xs h-8 px-3 rounded-lg shadow-2xs"
                      >
                        <span>Open DPR</span>
                        <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
