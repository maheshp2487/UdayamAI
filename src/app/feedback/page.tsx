'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function FeedbackPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [category, setCategory] = useState('');
  const [uxRating, setUxRating] = useState(0);
  const [finRating, setFinRating] = useState(0);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!category || uxRating === 0 || finRating === 0) {
      setErrorMsg(
        'Please choose a category and provide ratings for both Ease of Use and Financial Accuracy.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          uxRating,
          finRating,
          message,
          email,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        error?: string;
      };
      if (!res.ok || !data.id) {
        setErrorMsg(data.error || 'Could not submit feedback. Please try again.');
        return;
      }
      setSubmittedId(data.id);
    } catch {
      setErrorMsg('Network error while saving feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="container mx-auto px-4 py-24 flex items-center justify-center min-h-[70vh]">
        <Card className="max-w-lg w-full text-center py-10 border-emerald-200 bg-emerald-50/40">
          <CardContent className="space-y-5 flex flex-col items-center">
            <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-9 w-9 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Feedback Recorded!</h2>
            <p className="text-sm text-slate-600 px-4">
              Thank you for helping improve UdayamAI. Reference ID:{' '}
              <span className="font-mono text-xs bg-white px-2 py-0.5 rounded border border-emerald-200">
                {submittedId}
              </span>
            </p>
            <div className="flex gap-3 pt-2">
              <Link href="/agent">
                <Button className="bg-amber-600 hover:bg-amber-700 text-white text-xs">
                  Run Another Appraisal
                </Button>
              </Link>
              <Link href="/admin">
                <Button variant="outline" className="text-xs">
                  View System Status
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="mb-8 text-center space-y-3">
        <div className="inline-flex items-center justify-center p-3 bg-amber-50 border border-amber-200 rounded-full mb-2">
          <MessageSquare className="h-7 w-7 text-amber-700" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          We Value Your Ground Truth
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Report bugs, suggest features, or share feedback on our financial calculations and scheme matching accuracy.
        </p>
      </div>

      <Card className="shadow-md border-amber-200/70">
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle className="text-lg">Submit Feedback</CardTitle>
          </CardHeader>

          <CardContent className="space-y-6 pt-2">
            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label>Feedback Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v ?? '')}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a category..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bug">Bug Report / Technical Issue</SelectItem>
                  <SelectItem value="feature">Feature Request</SelectItem>
                  <SelectItem value="financial">Financial Accuracy / Scheme Rules</SelectItem>
                  <SelectItem value="ux">User Experience / Design</SelectItem>
                  <SelectItem value="general">General Feedback</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid md:grid-cols-2 gap-6 bg-slate-50 p-5 rounded-xl border border-slate-200">
              <div className="space-y-2">
                <Label className="text-slate-700">Platform Ease of Use</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setUxRating(star)}
                      aria-label={`Ease of use ${star} out of 5`}
                      className="cursor-pointer focus:outline-none"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          uxRating >= star
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 hover:text-amber-200'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700">Financial Accuracy</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFinRating(star)}
                      aria-label={`Financial accuracy ${star} out of 5`}
                      className="cursor-pointer focus:outline-none"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          finRating >= star
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 hover:text-amber-200'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="feedback-message">Detailed Feedback (Optional)</Label>
              <textarea
                id="feedback-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={2000}
                className="flex min-h-[120px] w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                placeholder="Share details, district, scheme or calculation notes..."
              />
            </div>

            <div className="space-y-2 pt-3 border-t">
              <Label htmlFor="feedback-email">Contact Email (Optional)</Label>
              <Input
                id="feedback-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
              />
            </div>
          </CardContent>

          <CardFooter className="flex justify-end border-t bg-slate-50/50 pt-5">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="min-w-[160px] bg-amber-600 hover:bg-amber-700 text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                </>
              ) : (
                'Submit Feedback'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
