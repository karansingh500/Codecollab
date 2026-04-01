'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';
import type { Session } from '@/types';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function Dashboard() {
  const router = useRouter();
  const { user, logout, checkAuth, isAuthenticated, isLoading } = useAuthStore();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [title, setTitle] = useState('');
  const [joinId, setJoinId] = useState('');
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      (async () => {
        try {
          const res = await api.getMySessions();
          setSessions(res);
        } catch (e: unknown) {
          toast.error(e instanceof Error ? e.message : 'Failed to load sessions');
        } finally {
          setLoadingSessions(false);
        }
      })();
    }
  }, [isLoading, isAuthenticated]);

  const createSession = async () => {
    if (!title.trim()) {
      toast.error('Please enter a session title');
      return;
    }
    
    try {
      setCreating(true);
      const newSession = await api.createSession({ title, language: 'javascript' });
      toast.success(`Session created! ID: ${newSession.sessionId}`);
      router.push(`/session/${newSession.sessionId}`);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to create session');
    } finally {
      setCreating(false);
    }
  };

  const joinSession = async () => {
    if (!joinId.trim()) {
      toast.error('Please enter a session ID');
      return;
    }
    
    const formattedId = joinId.trim().toUpperCase();

    // Interviewers should be able to open a session without "joining" as a candidate.
    // The join endpoint is intended for candidates only.
    if (user?.role === 'interviewer') {
      router.push(`/session/${formattedId}`);
      return;
    }
    
    try {
      setJoining(true);
      await api.joinSession(formattedId);
      toast.success('Joined session successfully!');
      router.push(`/session/${formattedId}`);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to join session');
    } finally {
      setJoining(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 py-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-1">
              Welcome, {user.name} ({user.role})
            </p>
          </div>
          <Button variant="secondary" onClick={handleLogout}>
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {user.role === 'interviewer' ? (
            <Card>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Create Session</h2>
              <div className="mt-4 space-y-3">
                <Input
                  label="Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter session title"
                />
                <Button isLoading={creating} onClick={createSession} className="w-full">
                  Create
                </Button>
              </div>
            </Card>
          ) : null}

          <Card>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Join Session</h2>
            <div className="mt-4 space-y-3">
              <Input
                label="Session ID"
                value={joinId}
                onChange={(e) => setJoinId(e.target.value.toUpperCase())}
                placeholder="6-char ID"
                maxLength={6}
              />
              <Button isLoading={joining} onClick={joinSession} className="w-full">
                {user.role === 'interviewer' ? 'Open' : 'Join'}
              </Button>
            </div>
          </Card>
        </div>

        <Card>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">My Sessions</h2>
          <div className="mt-4">
            {loadingSessions ? (
              <div className="text-gray-600 dark:text-gray-300">Loading sessions...</div>
            ) : sessions.length === 0 ? (
              <div className="text-gray-600 dark:text-gray-300">No sessions yet.</div>
            ) : (
              <div className="space-y-3">
                {sessions.map((s) => (
                  <button
                    key={s._id}
                    onClick={() => router.push(`/session/${s.sessionId}`)}
                    className="w-full text-left rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">{s.title}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">
                          {s.sessionId} • {new Date(s.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          s.status === 'completed'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                            : s.status === 'active'
                              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                              : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
                        }`}
                      >
                        {s.status}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
