'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Server, XCircle, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HealthPayload {
  status: string;
  aiConfigured: boolean;
  financialEngineChecks: {
    passed: boolean;
    results: string[];
  };
  timestamp: string;
}

interface FeedbackSummary {
  count: number;
  avgUx: number;
  avgFin: number;
  entries: Array<{
    id: string;
    category: string;
    uxRating: number;
    finRating: number;
    message: string;
    hasEmail: boolean;
    createdAt: string;
  }>;
}

export default function AdminPage() {
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [feedback, setFeedback] = useState<FeedbackSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDiagnostics = async () => {
    const [hRes, fRes] = await Promise.all([
      fetch('/api/health', { cache: 'no-store' }),
      fetch('/api/feedback', { cache: 'no-store' }),
    ]);
    if (!hRes.ok || !fRes.ok) {
      throw new Error('Failed to load system diagnostics.');
    }
    const [hData, fData] = await Promise.all([
      hRes.json() as Promise<HealthPayload>,
      fRes.json() as Promise<FeedbackSummary>,
    ]);
    return { hData, fData };
  };

  const loadDiagnostics = async () => {
    setLoading(true);
    setError(null);
    try {
      const { hData, fData } = await fetchDiagnostics();
      setHealth(hData);
      setFeedback(fData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch diagnostics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchDiagnostics()
      .then(({ hData, fData }) => {
        if (!active) return;
        setHealth(hData);
        setFeedback(fData);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to fetch diagnostics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="container mx-auto px-4 sm:px-6 py-12 max-w-5xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <Server className="h-6 w-6 text-amber-600" />
            System Status &amp; Financial Self-Tests
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Live configuration check, deterministic financial boundary assertions, and submitted user feedback (no secrets exposed).
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadDiagnostics}
          disabled={loading}
          className="text-xs border-slate-300"
        >
          <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Checks
        </Button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
          {error}
        </div>
      )}

      {health && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <div className="text-xs text-slate-500 font-semibold">Platform Health</div>
            <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              {health.status === 'ok' ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-600" />
              )}
              <span className="uppercase">{health.status}</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              {new Date(health.timestamp).toLocaleTimeString('en-IN')}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <div className="text-xs text-slate-500 font-semibold">Live AI Status</div>
            <div className="flex items-center gap-2 text-lg font-extrabold">
              {health.aiConfigured ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span className="text-emerald-800">Configured</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-600" />
                  <span className="text-red-700">Missing</span>
                </>
              )}
            </div>
            <div className="text-[11px] text-slate-500">
              API key status verified server-side
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <div className="text-xs text-slate-500 font-semibold">Loan Engine Self-Tests</div>
            <div className="flex items-center gap-2 text-lg font-extrabold">
              {health.financialEngineChecks.passed ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span className="text-emerald-800">
                    {health.financialEngineChecks.results.length} Passed
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-600" />
                  <span className="text-red-700">Failed</span>
                </>
              )}
            </div>
            <div className="text-[11px] text-slate-500">
              10/90 rule, Micro/Term caps &amp; out-of-range guards
            </div>
          </div>
        </div>
      )}

      {health && (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Boundary Test Log</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
            {health.financialEngineChecks.results.map((line, idx) => (
              <div
                key={idx}
                className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700"
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      )}

      {feedback && (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-amber-600" />
              Submitted Feedback ({feedback.count})
            </h2>
            {feedback.count > 0 && (
              <div className="text-xs font-mono text-slate-600">
                Avg UX: <strong>{feedback.avgUx}/5</strong> | Avg Accuracy:{' '}
                <strong>{feedback.avgFin}/5</strong>
              </div>
            )}
          </div>

          {feedback.entries.length === 0 ? (
            <p className="text-xs text-slate-500">No feedback entries recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {feedback.entries.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold uppercase text-amber-800">{entry.category}</span>
                    <span className="font-mono text-slate-500">
                      UX {entry.uxRating}/5 • Fin {entry.finRating}/5 •{' '}
                      {new Date(entry.createdAt).toLocaleString('en-IN')}
                    </span>
                  </div>
                  {entry.message && <p className="text-slate-700">{entry.message}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
