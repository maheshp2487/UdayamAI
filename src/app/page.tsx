'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Coins,
  Compass,
  Layers,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export default function Home() {
  const { language } = useLanguage();

  return (
    <div className="flex flex-col min-h-screen w-full min-w-0 bg-white text-slate-900">
      <section className="pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-slate-200 bg-gradient-to-b from-amber-50/40 via-white to-white">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl text-center min-w-0">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight mb-6 break-words">
            {language === 'hi' ? (
              <>
                अपने विचार को बनाएं{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-800">
                  बैंक-तैयार व्यापार योजना
                </span>
              </>
            ) : language === 'ta' ? (
              <>
                உங்கள் யோசனையை{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-800">
                  வங்கி திட்ட அறிக்கையாக
                </span>{' '}
                மாற்றுங்கள்
              </>
            ) : (
              <>
                Turn Your Business Idea Into a{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-800">
                  Bank-Ready Project Plan
                </span>
              </>
            )}
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto mb-8 break-words">
            {language === 'hi'
              ? 'अपना व्यवसाय विचार, जिला और बचत स्वयं दर्ज करें। कोई पूर्व-निर्धारित उत्तर नहीं — हर रिपोर्ट आपके वास्तविक विवरण के आधार पर तैयार होती है।'
              : language === 'ta'
              ? 'உங்கள் தொழில் யோசனை, மாவட்டம் மற்றும் சேமிப்பை நீங்களே உள்ளிடுங்கள். ஒவ்வொரு அறிக்கையும் உங்கள் விவரங்களுக்கேற்ப நேரடியாக உருவாக்கப்படும்.'
              : 'Enter your business idea, district, and available savings to generate a structured project report tailored to your inputs.'}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            <Link href="/agent" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 hover:from-amber-700 hover:to-amber-900 text-white font-bold text-sm sm:text-base px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {language === 'hi'
                    ? 'योजना बनाना शुरू करें'
                    : language === 'ta'
                    ? 'திட்டம் உருவாக்கத் தொடங்கு'
                    : 'Start My Business Plan'}
                </span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </Button>
            </Link>
            <Link href="/readiness" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto border-amber-300 text-amber-950 hover:bg-amber-50 font-semibold text-sm px-6 py-4 rounded-2xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Compass className="h-4 w-4 text-amber-700 shrink-0" />
                <span>
                  {language === 'hi'
                    ? 'तैयारी जांचें'
                    : language === 'ta'
                    ? 'தயார்நிலை சோதனை'
                    : 'Check Readiness'}
                </span>
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1 text-emerald-700">
              <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              {language === 'hi'
                ? '100% मैन्युअल इनपुट'
                : language === 'ta'
                ? 'முழுவதும் உங்கள் உள்ளீடு'
                : '100% Manual Input'}
            </span>
            <span className="flex items-center gap-1 text-slate-700">
              <Check className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              {language === 'hi'
                ? 'सटीक DSCR एवं EMI गणना'
                : language === 'ta'
                ? 'துல்லிய DSCR & EMI'
                : 'True DSCR & EMI Math'}
            </span>
            <span className="flex items-center gap-1 text-amber-800">
              <Check className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              PMEGP, MUDRA &amp; 10/90 Loans
            </span>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-3 break-words">
              {language === 'hi'
                ? 'यह मंच कैसे काम करता है'
                : language === 'ta'
                ? 'இது எவ்வாறு செயல்படுகிறது'
                : 'How Your Plan Is Built'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed break-words">
              {language === 'hi'
                ? 'बाजार अनुसंधान, मशीनरी लागत, और सरकारी योजनाओं की गणना सीधे आपके इनपुट से की जाती है।'
                : language === 'ta'
                ? 'சந்தை ஆய்வு, இயந்திர செலவு மற்றும் அரசு திட்டங்கள் அனைத்தும் உங்கள் விவரங்களிலிருந்து கணக்கிடப்படும்.'
                : 'Market analysis, equipment estimates, and subsidy structuring are computed fresh from the exact details you provide.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-amber-200/60 shadow-2xs space-y-3 min-w-0">
              <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 break-words">
                {language === 'hi'
                  ? '1. बाजार व उपकरण विश्लेषण'
                  : language === 'ta'
                  ? '1. சந்தை & இயந்திர ஆய்வு'
                  : '1. Market & Equipment Analysis'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed break-words">
                {language === 'hi'
                  ? 'आपके जिले के अनुसार मांग, प्रतिस्पर्धा, आवश्यक मशीनों की सूची और लाइसेंस।'
                  : language === 'ta'
                  ? 'உங்கள் பகுதிக்கான தேவை, போட்டி, இயந்திரப் பட்டியல் மற்றும் உரிமங்கள்.'
                  : 'Local catchment demand, competition, itemized equipment estimates, and required Indian registrations.'}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-emerald-200/60 shadow-2xs space-y-3 min-w-0">
              <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <TrendingUp className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 break-words">
                {language === 'hi'
                  ? '2. सटीक वित्तीय संरचना'
                  : language === 'ta'
                  ? '2. துல்லிய நிதி கட்டமைப்பு'
                  : '2. Deterministic Financial Math'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed break-words">
                {language === 'hi'
                  ? '100% पूंजी मिलान, 3Y/5Y/7Y EMI, वास्तविक DSCR, ब्रेक-ईवन और तिमाही मोरेटोरियम अनुसूची।'
                  : language === 'ta'
                  ? '100% முதலீட்டு கணக்கு, 3Y/5Y/7Y EMI, உண்மையான DSCR மற்றும் காலாண்டு தவணை அட்டவணை.'
                  : 'Exact 100% Means of Finance reconciliation, 3Y/5Y/7Y EMI, DSCR, break-even, and quarterly moratorium schedule.'}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-amber-200/60 shadow-2xs space-y-3 min-w-0">
              <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                <Coins className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 break-words">
                {language === 'hi'
                  ? '3. सब्सिडी व तैयारी स्कोर'
                  : language === 'ta'
                  ? '3. மானியம் & தயார்நிலை'
                  : '3. Schemes & Readiness Check'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed break-words">
                {language === 'hi'
                  ? 'PMEGP, MUDRA, PM SVANidhi, CGTMSE और 10/90 ऋण पात्रता के साथ पारदर्शी AHP स्कोर।'
                  : language === 'ta'
                  ? 'PMEGP, MUDRA, PM SVANidhi, CGTMSE மற்றும் 10/90 கடன் விதிகளுடன் AHP மதிப்பீடு.'
                  : 'Matched PMEGP, MUDRA, PM SVANidhi, CGTMSE, and 10/90 concessional rules alongside transparent AHP readiness scoring.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
