import { create } from 'zustand';
import type { ChatMessage } from '@/types';

interface SessionState {
  code: string;
  language: string;
  messages: ChatMessage[];
  participantCount: number;
  isConnected: boolean;
  terminalOutput: string;
  isRunning: boolean;
  currentRunId: string | null;
  setCode: (code: string) => void;
  setLanguage: (language: string) => void;
  addMessage: (message: ChatMessage) => void;
  setMessages: (messages: ChatMessage[]) => void;
  setParticipantCount: (count: number) => void;
  setConnected: (connected: boolean) => void;
  clearTerminal: () => void;
  appendTerminal: (text: string) => void;
  setRunning: (isRunning: boolean, runId?: string | null) => void;
  reset: () => void;
}

const DEFAULT_CODE = '';

export const useSessionStore = create<SessionState>((set) => ({
  code: DEFAULT_CODE,
  language: 'javascript',
  messages: [],
  participantCount: 0,
  isConnected: false,
  terminalOutput: '',
  isRunning: false,
  currentRunId: null,

  setCode: (code) => set({ code }),
  setLanguage: (language) => set({ language }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setMessages: (messages) => set({ messages }),
  setParticipantCount: (count) => set({ participantCount: count }),
  setConnected: (connected) => set({ isConnected: connected }),
  clearTerminal: () => set({ terminalOutput: '' }),
  appendTerminal: (text) => set((state) => ({ terminalOutput: `${state.terminalOutput}${text}` })),
  setRunning: (isRunning, runId = null) => set({ isRunning, currentRunId: runId }),
  reset: () =>
    set({
      code: DEFAULT_CODE,
      language: 'javascript',
      messages: [],
      participantCount: 0,
      isConnected: false,
      terminalOutput: '',
      isRunning: false,
      currentRunId: null,
    }),
}));
