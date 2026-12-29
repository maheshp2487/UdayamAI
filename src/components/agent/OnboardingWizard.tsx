'use client';

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Globe,
  Info,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import type { AgentFormDraft } from './constants';

interface OnboardingWizardProps {
  wizardStep: number;
  form: AgentFormDraft;
  error: string | null;
  onUpdate: <K extends keyof AgentFormDraft>(field: K, value: AgentFormDraft[K]) => void;
  onStepChange: (step: number) => void;
  onError: (msg: string | null) => void;
  onSubmit: () => void;
}

export function OnboardingWizard({
  wizardStep,
  form,
  error,
  onUpdate,
  onStepChange,
  onError,
  onSubmit,
}: OnboardingWizardProps) {
  const { language, setLanguage, t } = useLanguage();
  const parsedBudget = Number(form.budget);

  return (
    <div className="max-w-3xl mx-auto space-y-6 min-w-0">
      {wizardStep === 1 && (
        <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center space-x-2 text-amber-900 text-xs font-bold min-w-0">
            <Globe className="h-4 w-4 text-amber-700 shrink-0" />
            <span className="break-words">{t.selectLanguage}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिन्दी' },
                { code: 'ta', label: 'தமிழ்' },
              ] as const
            ).map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  language === l.code
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white border border-amber-200 text-amber-900 hover:bg-amber-100/60'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <span className="text-amber-700 font-mono tracking-wider uppercase font-bold">
            {t.questionTag(wizardStep, 5)}
          </span>
          <span className="text-slate-400 font-mono">{t.completedPct(wizardStep * 20)}</span>
        </div>
        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-amber-600 transition-all duration-300 rounded-full"
            style={{ width: `${wizardStep * 20}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start space-x-2">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {/* Question 1: Manual Idea + Optional Name */}
      {wizardStep === 1 && (
        <div className="space-y-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight break-words">
              {t.q1Title}
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed break-words">
              {t.q1Subtitle}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-amber-300/90 shadow-sm space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="business-idea-input"
                className="block text-xs font-bold text-amber-950 uppercase tracking-wider"
              >
                {language === 'hi'
                  ? 'व्यवसाय का विचार लिखें *'
                  : language === 'ta'
                  ? 'தொழில் யோசனையை எழுதுங்கள் *'
                  : 'Your Business Idea *'}
              </label>
              <textarea
                id="business-idea-input"
                rows={3}
                value={form.idea}
                onChange={(e) => onUpdate('idea', e.target.value)}
                placeholder={t.q1Placeholder}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-amber-600 focus:ring-4 focus:ring-amber-100 font-medium transition-all"
              />
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100">
              <label
                htmlFor="business-name-input"
                className="block text-xs font-semibold text-slate-700"
              >
                {language === 'hi'
                  ? 'दुकान / व्यवसाय का नाम (वैकल्पिक — यदि न लिखें तो आपका विचार ही शीर्षक होगा)'
                  : language === 'ta'
                  ? 'கடை / நிறுவனத்தின் பெயர் (விருப்பத்திற்குரியது)'
                  : 'Your Business / Shop Name (Optional)'}
              </label>
              <input
                id="business-name-input"
                type="text"
                value={form.businessName}
                onChange={(e) => onUpdate('businessName', e.target.value)}
                placeholder={
                  language === 'hi'
                    ? 'उदाहरण: मेरा सिलाई केंद्र'
                    : language === 'ta'
                    ? 'எ.கா: எனது தையல் மையம்'
                    : 'Optional — leave blank to use your idea as the title'
                }
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-100"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              onClick={() => {
                if (form.idea.trim().length < 3) {
                  onError(
                    language === 'hi'
                      ? 'कृपया अपने व्यवसाय का विचार लिखें (कम से कम 3 अक्षर)।'
                      : language === 'ta'
                      ? 'உங்கள் தொழில் யோசனையை உள்ளிடவும் (குறைந்தது 3 எழுத்துகள்).'
                      : 'Please enter your business idea (at least 3 characters).'
                  );
                  return;
                }
                onError(null);
                onStepChange(2);
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-6 py-2.5 rounded-lg shadow-sm flex items-center space-x-2"
            >
              <span>{t.btnContinue}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Button>
          </div>
        </div>
      )}

      {/* Question 2: Location & Area */}
      {wizardStep === 2 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight break-words">
              {t.q2Title}
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed break-words">
              {t.q2Subtitle}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2">
            <label
              htmlFor="location-input"
              className="text-xs font-semibold text-slate-700 flex items-center"
            >
              <MapPin className="h-3.5 w-3.5 mr-1 text-amber-600 shrink-0" />
              {t.q2DistrictLabel} *
            </label>
            <input
              id="location-input"
              type="text"
              value={form.location}
              onChange={(e) => onUpdate('location', e.target.value)}
              placeholder={t.q2DistrictPlaceholder}
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-100 font-medium"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              {t.q2AreaLabel} *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {(
                [
                  {
                    id: 'Rural',
                    title: t.q2RuralTitle,
                    badge: t.q2RuralBadge,
                    sub: t.q2RuralSub,
                    badgeClass: 'text-emerald-700',
                  },
                  {
                    id: 'Urban',
                    title: t.q2UrbanTitle,
                    badge: t.q2UrbanBadge,
                    sub: t.q2UrbanSub,
                    badgeClass: 'text-blue-700',
                  },
                ] as const
              ).map((area) => {
                const isSelected = form.areaType === area.id;
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => onUpdate('areaType', area.id)}
                    className={`p-4 sm:p-5 rounded-xl border text-left flex items-center justify-between gap-3 min-w-0 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-amber-600 bg-amber-50/50 shadow-xs ring-1 ring-amber-600'
                        : 'border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/30 shadow-2xs'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-slate-900 break-words">
                        {area.title}
                      </div>
                      <div className={`text-xs font-medium mt-1 break-words ${area.badgeClass}`}>
                        {area.badge}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 break-words">{area.sub}</div>
                    </div>
                    <div
                      className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                        isSelected
                          ? 'border-amber-600 bg-amber-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="outline"
              onClick={() => onStepChange(1)}
              className="border-slate-300 text-slate-700 text-xs"
            >
              <ArrowLeft className="h-4 w-4 mr-1 shrink-0" />
              {t.btnBack}
            </Button>
            <Button
              onClick={() => {
                if (form.location.trim().length < 2) {
                  onError('Please enter your district and state.');
                  return;
                }
                if (!form.areaType) {
                  onError('Please select Rural or Urban area.');
                  return;
                }
                onError(null);
                onStepChange(3);
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-6 py-2.5 rounded-lg shadow-sm flex items-center space-x-2"
            >
              <span>{t.btnContinue}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Button>
          </div>
        </div>
      )}

      {/* Question 3: Premises */}
      {wizardStep === 3 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight break-words">
              {t.q3Title}
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed break-words">
              {t.q3Subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {(
              [
                {
                  id: 'Roadside Kiosk / Cart',
                  title: t.q3KioskTitle,
                  sub: t.q3KioskSub,
                },
                {
                  id: 'Rented Commercial Space',
                  title: t.q3ShopTitle,
                  sub: t.q3ShopSub,
                },
                {
                  id: 'Owned Land / House Front',
                  title: t.q3HomeTitle,
                  sub: t.q3HomeSub,
                },
              ] as const
            ).map((premise) => {
              const isSelected = form.premisesType === premise.id;
              return (
                <button
                  key={premise.id}
                  type="button"
                  onClick={() => onUpdate('premisesType', premise.id)}
                  className={`p-4 sm:p-5 rounded-xl border text-left flex items-center justify-between gap-3 min-w-0 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-amber-600 bg-amber-50/50 shadow-xs ring-1 ring-amber-600'
                      : 'border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/30 shadow-2xs'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-slate-900 break-words">
                      {premise.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 leading-snug break-words">
                      {premise.sub}
                    </div>
                  </div>
                  <div
                    className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                      isSelected
                        ? 'border-amber-600 bg-amber-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="outline"
              onClick={() => onStepChange(2)}
              className="border-slate-300 text-slate-700 text-xs"
            >
              <ArrowLeft className="h-4 w-4 mr-1 shrink-0" />
              {t.btnBack}
            </Button>
            <Button
              onClick={() => {
                if (!form.premisesType) {
                  onError('Please choose your shop or premises type.');
                  return;
                }
                onError(null);
                onStepChange(4);
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-6 py-2.5 rounded-lg shadow-sm flex items-center space-x-2"
            >
              <span>{t.btnContinue}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Button>
          </div>
        </div>
      )}

      {/* Question 4: Margin Capital & Scale */}
      {wizardStep === 4 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight break-words">
              {t.q4Title}
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed break-words">
              {t.q4Subtitle}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="budget-input" className="text-xs font-semibold text-slate-700">
                {t.q4BudgetLabel} *
              </label>
              {form.budget && Number.isFinite(parsedBudget) && parsedBudget > 0 && (
                <span className="text-lg font-bold font-mono text-amber-700">
                  ₹{parsedBudget.toLocaleString('en-IN')}
                </span>
              )}
            </div>

            <input
              id="budget-input"
              type="number"
              min={5000}
              step={1000}
              value={form.budget}
              onChange={(e) => onUpdate('budget', e.target.value)}
              placeholder="e.g. 50000"
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-sm text-slate-900 font-mono font-semibold focus:outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-100"
            />

            <div className="text-[11px] text-slate-500 flex items-start gap-1.5 pt-1">
              <Info className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span className="break-words">{t.q4BudgetTip}</span>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              {t.q4ScaleLabel} *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {(
                [
                  {
                    id: 'Micro / Mobile Kiosk',
                    title: t.q4ScaleMicroTitle,
                    sub: t.q4ScaleMicroSub,
                  },
                  {
                    id: 'Standard Small Commercial Unit',
                    title: t.q4ScaleStandardTitle,
                    sub: t.q4ScaleStandardSub,
                  },
                  {
                    id: 'Expanded Facility / Production Plant',
                    title: t.q4ScaleFacilityTitle,
                    sub: t.q4ScaleFacilitySub,
                  },
                ] as const
              ).map((s) => {
                const isSelected = form.businessScale === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onUpdate('businessScale', s.id)}
                    className={`p-4 sm:p-5 rounded-xl border text-left flex items-center justify-between gap-3 min-w-0 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-amber-600 bg-amber-50/50 shadow-xs ring-1 ring-amber-600'
                        : 'border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/30 shadow-2xs'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-slate-900 break-words">
                        {s.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 leading-snug break-words">
                        {s.sub}
                      </div>
                    </div>
                    <div
                      className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                        isSelected
                          ? 'border-amber-600 bg-amber-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="outline"
              onClick={() => onStepChange(3)}
              className="border-slate-300 text-slate-700 text-xs"
            >
              <ArrowLeft className="h-4 w-4 mr-1 shrink-0" />
              {t.btnBack}
            </Button>
            <Button
              onClick={() => {
                if (!form.budget.trim() || !Number.isFinite(parsedBudget) || parsedBudget < 5000) {
                  onError('Please enter your available savings (minimum ₹5,000).');
                  return;
                }
                if (!form.businessScale) {
                  onError('Please choose your planned business scale.');
                  return;
                }
                onError(null);
                onStepChange(5);
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-6 py-2.5 rounded-lg shadow-sm flex items-center space-x-2"
            >
              <span>{t.btnContinue}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Button>
          </div>
        </div>
      )}

      {/* Question 5: Category & Experience */}
      {wizardStep === 5 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight break-words">
              {t.q5Title}
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed break-words">
              {t.q5Subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {(
              [
                { id: 'Women', title: t.q5WomenTitle, sub: t.q5WomenSub },
                { id: 'SC / ST', title: t.q5ScStTitle, sub: t.q5ScStSub },
                { id: 'OBC / Minorities', title: t.q5ObcTitle, sub: t.q5ObcSub },
                { id: 'Ex-Servicemen', title: 'Ex-Servicemen', sub: t.q5ScStSub },
                { id: 'General', title: t.q5GenTitle, sub: t.q5GenSub },
              ] as const
            ).map((cat) => {
              const isSelected = form.entrepreneurCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onUpdate('entrepreneurCategory', cat.id)}
                  className={`p-4 sm:p-5 rounded-xl border text-left flex items-center justify-between gap-3 min-w-0 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-amber-600 bg-amber-50/50 shadow-xs ring-1 ring-amber-600'
                      : 'border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/30 shadow-2xs'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-slate-900 break-words">
                      {cat.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 leading-snug break-words">
                      {cat.sub}
                    </div>
                  </div>
                  <div
                    className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                      isSelected
                        ? 'border-amber-600 bg-amber-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-2 pt-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              {t.q5ExpLabel} *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  { id: 'Beginner / First-Time', label: t.q5ExpBeginner },
                  { id: 'Experienced (1-3 Years)', label: t.q5ExpExperienced },
                  { id: 'Skilled / Artisan', label: t.q5ExpArtisan },
                ] as const
              ).map((exp) => {
                const isSelected = form.experienceLevel === exp.id;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => onUpdate('experienceLevel', exp.id)}
                    className={`p-3.5 rounded-xl border text-left flex items-center justify-between gap-2 min-w-0 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-amber-600 bg-amber-50/50 shadow-xs ring-1 ring-amber-600'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 shadow-2xs'
                    }`}
                  >
                    <div className="font-semibold text-xs text-slate-900 break-words min-w-0">
                      {exp.label}
                    </div>
                    <div
                      className={`h-4 w-4 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                        isSelected
                          ? 'border-amber-600 bg-amber-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200">
            <Button
              variant="outline"
              onClick={() => onStepChange(4)}
              className="border-slate-300 text-slate-700 text-xs"
            >
              <ArrowLeft className="h-4 w-4 mr-1 shrink-0" />
              {t.btnBack}
            </Button>
            <Button
              onClick={() => {
                if (!form.entrepreneurCategory) {
                  onError('Please select your applicant category.');
                  return;
                }
                if (!form.experienceLevel) {
                  onError('Please select your prior experience level.');
                  return;
                }
                onError(null);
                onSubmit();
              }}
              className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white text-xs font-bold px-6 py-3 rounded-lg shadow-sm flex items-center space-x-2"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>{t.btnGenerateDPR}</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
