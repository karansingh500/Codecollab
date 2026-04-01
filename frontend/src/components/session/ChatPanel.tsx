'use client';

import { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '@/types';
import { Button } from '@/components/ui/Button';

const AVATAR_BG = [
  'bg-blue-600',
  'bg-green-600',
  'bg-purple-600',
  'bg-pink-600',
  'bg-yellow-600',
  'bg-indigo-600',
] as const;

function getAvatarColor(name: string) {
  const first = (name || 'U')[0].toUpperCase();
  const code = first.charCodeAt(0);
  return AVATAR_BG[code % AVATAR_BG.length];
}

export function ChatPanel({
  messages,
  currentUserId,
  onSend,
  disabled = false,
}: {
  messages: ChatMessage[];
  currentUserId: string;
  onSend: (message: string) => void;
  disabled?: boolean;
}) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const canSend = !disabled && input.trim().length > 0;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    onSend(input.trim());
    setInput('');
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, idx) => {
          const isMine = m.userId === currentUserId;
          const avatarLetter = (m.userName || 'U')[0]?.toUpperCase();
          const avatarBg = getAvatarColor(m.userName);

          return (
            <div key={`${m.timestamp}-${idx}`} className={`flex ${isMine ? 'flex-row-reverse' : 'flex-row'} gap-2`}>
              <div className={`w-7 h-7 rounded-full ${avatarBg} flex items-center justify-center text-xs font-bold text-white shrink-0`}>
                {avatarLetter}
              </div>

              <div className={`max-w-[200px] ${isMine ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className="text-[11px] opacity-70 text-gray-600 dark:text-gray-300">
                  {m.userName}
                </div>
                <div
                  className={`rounded-lg px-3 py-2 text-sm break-words ${
                    isMine
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                  }`}
                >
                  {m.message}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={onSubmit} className="p-3 border-t border-gray-200 dark:border-gray-700 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={disabled}
          placeholder={disabled ? 'Chat disabled' : 'Type a message...'}
          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
        <Button type="submit" disabled={!canSend}>
          Send
        </Button>
      </form>
    </div>
  );
}
