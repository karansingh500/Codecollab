'use client';

import { Button } from '@/components/ui/Button';

type Props = {
  output: string;
  isRunning: boolean;
  onRun: () => void;
  onClear: () => void;
};

export function TerminalPanel({ output, isRunning, onRun, onClear }: Props) {
  return (
    <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-950">
      <div className="flex items-center justify-between px-4 py-2">
        <div className="text-sm font-semibold text-gray-900 dark:text-white">Terminal</div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={onClear} disabled={isRunning}>
            Clear
          </Button>
          <Button onClick={onRun} isLoading={isRunning}>
            Run
          </Button>
        </div>
      </div>
      <div className="px-4 pb-3">
        <pre className="h-44 overflow-auto rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-3 text-xs text-gray-900 dark:text-gray-100 whitespace-pre-wrap">
          {output || 'Run code to see output here...'}
        </pre>
      </div>
    </div>
  );
}
