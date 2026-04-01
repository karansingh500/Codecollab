'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Feedback } from '@/types';
import { Button } from '@/components/ui/Button';
import { toast } from 'sonner';

function RatingRow({
  label,
  color,
  value,
}: {
  label: string;
  color: string;
  value: number;
}) {
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-900">
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-sm text-gray-600 dark:text-gray-300">{label}</div>
    </div>
  );
}

export function FeedbackModal({
  sessionId,
  isInterviewer,
  onClose,
}: {
  sessionId: string;
  isInterviewer: boolean;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [existingFeedback, setExistingFeedback] = useState<Feedback | null>(null);

  const [problemSolving, setProblemSolving] = useState(3);
  const [codeQuality, setCodeQuality] = useState(3);
  const [communication, setCommunication] = useState(3);
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const fb = await api.getSessionFeedback(sessionId);
        if (!mounted) return;
        setExistingFeedback(fb);
      } catch {
        if (!mounted) return;
        setExistingFeedback(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, [sessionId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isInterviewer) return;

    setSubmitting(true);
    try {
      const fb = await api.submitFeedback(sessionId, {
        problemSolving,
        codeQuality,
        communication,
        comments,
      });
      setExistingFeedback(fb);
      toast.success('Feedback submitted');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Feedback</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-900 dark:hover:text-white"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="text-gray-600 dark:text-gray-300">Loading...</div>
          ) : existingFeedback ? (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <RatingRow label="Problem Solving" color="text-blue-600" value={existingFeedback.problemSolving} />
                <RatingRow label="Code Quality" color="text-green-600" value={existingFeedback.codeQuality} />
                <RatingRow label="Communication" color="text-purple-600" value={existingFeedback.communication} />
              </div>
              <div className="rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-4">
                <div className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap">
                  {existingFeedback.comments || 'No comments provided.'}
                </div>
              </div>
            </div>
          ) : isInterviewer ? (
            <form onSubmit={submit} className="space-y-5">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Problem Solving: {problemSolving}</label>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={problemSolving}
                  onChange={(e) => setProblemSolving(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Code Quality: {codeQuality}</label>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={codeQuality}
                  onChange={(e) => setCodeQuality(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Communication: {communication}</label>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={communication}
                  onChange={(e) => setCommunication(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Comments</label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Write feedback..."
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={onClose}>
                  Close
                </Button>
                <Button type="submit" isLoading={submitting}>
                  Submit
                </Button>
              </div>
            </form>
          ) : (
            <div className="text-gray-600 dark:text-gray-300">No feedback submitted yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
