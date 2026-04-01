'use client';

import type { Session, User } from '@/types';
import { Button } from '@/components/ui/Button';

const LANGS = ['javascript', 'typescript', 'python', 'java', 'cpp', 'go'] as const;

export function SessionHeader({
  session,
  user,
  language,
  participantCount,
  onLanguageChange,
  onComplete,
  onShowFeedback,
}: {
  session: Session;
  user: User;
  language: string;
  participantCount: number;
  onLanguageChange: (lang: string) => void;
  onComplete: () => void;
  onShowFeedback: () => void;
}) {
  const isInterviewer = user.role === 'interviewer';
  const isCompleted = session.status === 'completed';

  return (
    <div className="w-full flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold text-gray-900 dark:text-white truncate">{session.title}</h1>
          <span className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700">
            {session.sessionId}
          </span>
          <span className="text-sm text-gray-600 dark:text-gray-300">👥 {participantCount}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          disabled={isCompleted}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white"
        >
          {LANGS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        {isInterviewer && !isCompleted ? (
          <Button variant="danger" onClick={onComplete}>
            End Session
          </Button>
        ) : null}

        {isCompleted ? (
          <Button variant="secondary" onClick={onShowFeedback}>
            {isInterviewer ? 'Feedback' : 'View Feedback'}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
