'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export default function BusinessIdeasPage() {
  const router = useRouter();
  const { language } = useLanguage();
  const [idea, setIdea] = useState('');
  const [location, setLocation] = useState('');
  const [budget, setBudget] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (idea.trim().length < 3 || location.trim().length < 2) {
      setError('Please enter both your business idea and your district & state.');
      return;
    }
    setError(null);
    const params = new URLSearchParams({
      idea: idea.trim(),
      location: location.trim(),
    });
    if (budget.trim()) params.set('budget', budget.trim());
    router.push(`/agent?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 py-14 px-4">
      <div className="max-w-xl mx-auto bg-white rounded-3xl border border-amber-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 break-words">
            {language === 'hi'
              ? 'अपना व्यवसाय विचार दर्ज करें'
              : language === 'ta'
              ? 'உங்கள் தொழில் யோசனையை உள்ளிடுங்கள்'
              : 'Start With Your Own Business Idea'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Type your business idea and district below to continue into the full 5-step appraisal questionnaire.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="custom-idea" className="block text-xs font-bold text-slate-800">
              Business Idea *
            </label>
            <input
              id="custom-idea"
              type="text"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="e.g. Tailoring boutique"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="custom-location"
              className="text-xs font-bold text-slate-800 flex items-center gap-1"
            >
              <MapPin className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              District &amp; State *
            </label>
            <input
              id="custom-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Madurai, Tamil Nadu"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="custom-budget" className="block text-xs font-bold text-slate-800">
              Available Savings in ₹ (Optional here)
            </label>
            <input
              id="custom-budget"
              type="number"
              min={5000}
              step={1000}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g. 50000"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Continue to Appraisal</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Button>
        </form>
      </div>
    </div>
  );
}
