'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { Session } from '@/types';
import { api } from '@/lib/api';
import { getSocket, disconnectSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/authStore';
import { useSessionStore } from '@/store/sessionStore';
import { SessionHeader } from '@/components/session/SessionHeader';
import { CodeEditor } from '@/components/session/CodeEditor';
import { ChatPanel } from '@/components/session/ChatPanel';
import { FeedbackModal } from '@/components/session/FeedbackModal';
import { TerminalPanel } from '@/components/session/TerminalPanel';

type RoomJoinedPayload = { participantCount?: number };
type UserPresencePayload = { userName?: string; participantCount?: number };
type SyncCodePayload = { code?: string };
type ReceiveMessagePayload = { userId: string; userName: string; message: string; timestamp?: string };
type LanguageChangedPayload = { language?: string };
type SocketErrorPayload = { message?: string };
type TerminalStartPayload = { sessionId: string; runId: string };
type TerminalOutputPayload = {
  sessionId: string;
  runId: string;
  stream: 'stdout' | 'stderr' | 'system';
  data: string;
};
type TerminalExitPayload = {
  sessionId: string;
  runId: string;
  exitCode: number | null;
  durationMs: number;
};

export default function SessionPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { user, checkAuth, isAuthenticated, isLoading } = useAuthStore();
  const {
    code,
    language,
    messages,
    participantCount,
    setCode,
    setLanguage,
    addMessage,
    setMessages,
    setParticipantCount,
    setConnected,
    terminalOutput,
    isRunning,
    clearTerminal,
    appendTerminal,
    setRunning,
    reset
  } = useSessionStore();

  const [session, setSession] = useState<Session | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeTerminalRunIdRef = useRef<string | null>(null);

  const isCompleted = session?.status === 'completed';
  const isInterviewer = (() => {
    if (!session || !user) return false;
    const interviewerId =
      typeof session.interviewer === 'string' ? session.interviewer : session.interviewer.id;
    return interviewerId === user.id;
  })();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const { session, messages } = await api.getSession(id);
        if (!mounted) return;
        setSession(session);
        setCode(session.code);
        setLanguage(session.language);
        setMessages(messages);
      } catch (e: unknown) {
        toast.error(e instanceof Error ? e.message : 'Failed to load session');
        router.push('/dashboard');
      } finally {
        if (mounted) setLoadingSession(false);
      }
    };

    if (!isLoading && isAuthenticated) {
      load();
    }

    return () => {
      mounted = false;
      reset();
    };
  }, [id, isLoading, isAuthenticated, router, setCode, setLanguage, setMessages, reset]);

  useEffect(() => {
    const sessionId = session?.sessionId;
    const sessionStatus = session?.status;
    const userName = user?.name;

    if (!user || !sessionId || !userName || loadingSession) return;
    if (sessionStatus === 'completed') return;

    const socket = getSocket();

    const onRoomJoined = (payload: RoomJoinedPayload) => {
      setParticipantCount(payload?.participantCount ?? 1);
      setConnected(true);
    };

    const onUserJoined = (payload: UserPresencePayload) => {
      setParticipantCount(payload?.participantCount ?? 1);
      if (payload?.userName) toast.success(`${payload.userName} joined`);
    };

    const onUserLeft = (payload: UserPresencePayload) => {
      setParticipantCount(payload?.participantCount ?? 1);
      if (payload?.userName) toast.message(`${payload.userName} left`);
    };

    const onSyncCode = (payload: SyncCodePayload) => {
      if (typeof payload?.code === 'string') setCode(payload.code);
    };

    const onReceiveMessage = (payload: ReceiveMessagePayload) => {
      if (!payload) return;
      addMessage({
        userId: payload.userId,
        userName: payload.userName,
        message: payload.message,
        timestamp: payload.timestamp || new Date().toISOString(),
      });
    };

    const onLanguageChanged = (payload: LanguageChangedPayload) => {
      if (payload?.language) setLanguage(payload.language);
    };

    const onError = (payload: SocketErrorPayload) => {
      toast.error(payload?.message || 'Socket error');
    };

    const onTerminalStart = (payload: TerminalStartPayload) => {
      if (!payload || payload.sessionId !== sessionId) return;
      activeTerminalRunIdRef.current = payload.runId;
      clearTerminal();
      setRunning(true, payload.runId);
    };

    const onTerminalOutput = (payload: TerminalOutputPayload) => {
      if (!payload || payload.sessionId !== sessionId) return;
      if (activeTerminalRunIdRef.current && payload.runId !== activeTerminalRunIdRef.current) return;
      appendTerminal(payload.data);
    };

    const onTerminalExit = (payload: TerminalExitPayload) => {
      if (!payload || payload.sessionId !== sessionId) return;
      if (activeTerminalRunIdRef.current && payload.runId !== activeTerminalRunIdRef.current) return;
      setRunning(false, payload.runId);
      appendTerminal(`\n\n[exit ${payload.exitCode ?? 'null'} | ${payload.durationMs}ms]\n`);
      activeTerminalRunIdRef.current = null;
    };

    socket.emit('join-room', { sessionId, userName });
    socket.on('room-joined', onRoomJoined);
    socket.on('user-joined', onUserJoined);
    socket.on('user-left', onUserLeft);
    socket.on('sync-code', onSyncCode);
    socket.on('receive-message', onReceiveMessage);
    socket.on('language-changed', onLanguageChanged);
    socket.on('error', onError);
    socket.on('terminal-start', onTerminalStart);
    socket.on('terminal-output', onTerminalOutput);
    socket.on('terminal-exit', onTerminalExit);

    return () => {
      socket.off('room-joined', onRoomJoined);
      socket.off('user-joined', onUserJoined);
      socket.off('user-left', onUserLeft);
      socket.off('sync-code', onSyncCode);
      socket.off('receive-message', onReceiveMessage);
      socket.off('language-changed', onLanguageChanged);
      socket.off('error', onError);
      socket.off('terminal-start', onTerminalStart);
      socket.off('terminal-output', onTerminalOutput);
      socket.off('terminal-exit', onTerminalExit);
      disconnectSocket();
    };
  }, [
    user,
    session?.sessionId,
    session?.status,
    loadingSession,
    setParticipantCount,
    setConnected,
    setCode,
    addMessage,
    setLanguage,
    clearTerminal,
    appendTerminal,
    setRunning,
  ]);

  const handleRun = () => {
    if (!session) return;
    if (isCompleted) return;
    if (isRunning) return;
    getSocket().emit('run-code', { sessionId: session.sessionId, language, code });
  };

  const handleCodeChange = (next: string) => {
    setCode(next);
    if (!session || !user) return;
    if (isCompleted) return;

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      getSocket().emit('code-update', { sessionId: session.sessionId, code: next, userId: user.id });
    }, 300);
  };

  const handleSendMessage = (message: string) => {
    if (!session) return;
    getSocket().emit('send-message', { sessionId: session.sessionId, message });
  };

  const handleLanguageChange = (lang: string) => {
    if (!session) return;
    setLanguage(lang);
    getSocket().emit('language-change', { sessionId: session.sessionId, language: lang });
  };

  const handleComplete = async () => {
    if (!session) return;
    if (!confirm('End this session?')) return;
    try {
      const updated = await api.completeSession(session.sessionId);
      setSession(updated);
      toast.success('Session completed');
      setShowFeedback(true);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to complete session');
    }
  };

  if (isLoading || loadingSession || !user || !session) {
    return (
      <div className="h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Loading...
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <SessionHeader
        session={session}
        user={user}
        language={language}
        participantCount={participantCount}
        onLanguageChange={handleLanguageChange}
        onComplete={handleComplete}
        onShowFeedback={() => setShowFeedback(true)}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1">
            <CodeEditor code={code} language={language} onChange={handleCodeChange} readOnly={isCompleted} />
          </div>
          <div className="w-80 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
            <ChatPanel
              messages={messages}
              currentUserId={user.id}
              onSend={handleSendMessage}
              disabled={isCompleted}
            />
          </div>
        </div>

        <TerminalPanel
          output={terminalOutput}
          isRunning={isRunning}
          onRun={handleRun}
          onClear={clearTerminal}
        />
      </div>

      {showFeedback ? (
        <FeedbackModal
          sessionId={session.sessionId}
          isInterviewer={isInterviewer}
          onClose={() => setShowFeedback(false)}
        />
      ) : null}
    </div>
  );
}
