'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function Home() {
  const router = useRouter();
  const { checkAuth, isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isLoading, isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0A0F1C] text-gray-900 dark:text-white overflow-hidden relative">
      {/* Decorative Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full pointer-events-none dark:bg-blue-600/30" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none dark:bg-purple-600/20" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-blue-500/30 text-white">
            🚀
          </div>
          <span className="text-2xl font-extrabold tracking-tight">Code<span className="text-blue-600">Collab</span></span>
        </div>
        
        <nav className="flex items-center gap-4">
          {isLoading ? (
            <div className="h-10 w-32 bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse" />
          ) : isAuthenticated ? (
            <Link 
              href="/dashboard" 
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-all shadow-lg shadow-blue-500/25 active:scale-95"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link 
                href="/login" 
                className="hidden sm:block px-6 py-2.5 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white font-medium transition-colors"
              >
                Sign In
              </Link>
              <Link 
                href="/register" 
                className="px-6 py-2.5 bg-gray-900 text-white dark:bg-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 font-bold rounded-xl transition-all active:scale-95 shadow-md"
              >
                Get Started Free
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-20 pb-32 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 mb-8 text-sm font-medium">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          Next-Gen Interview Platform
        </div>

        <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1] max-w-4xl mx-auto">
          Master Technical Interviews <br className="hidden sm:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400">
            In Real-Time
          </span>
        </h1>

        <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-12 leading-relaxed">
          The ultimate collaborative coding environment built to simulate real-world developer workflows. Ace your technical interviews with instant code sync, live chat, and dedicated feedback loops.
        </p>

        {!isAuthenticated && !isLoading && (
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            <Link 
              href="/register" 
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-[0_0_40px_-10px_rgba(37,99,235,0.3)] hover:shadow-[0_0_60px_-15px_rgba(37,99,235,0.5)] active:scale-95 text-lg"
            >
              Start Your First Session
            </Link>
            <Link 
              href="/login" 
              className="w-full sm:w-auto px-8 py-4 border border-gray-300 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-white font-bold rounded-xl transition-all active:scale-95 text-lg backdrop-blur-sm shadow-sm"
            >
              Sign In to Account
            </Link>
          </div>
        )}

        {/* Feature Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-32 text-left w-full">
          <div className="p-6 rounded-2xl bg-white/60 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700/50 hover:border-blue-500/50 hover:shadow-lg dark:hover:bg-gray-800/60 transition-all group backdrop-blur-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
              ⚡
            </div>
            <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Zero Latency</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
              Experience seamless peer-to-peer code synchronization. No delays, no waiting. See every keystroke as it happens.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/60 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700/50 hover:border-purple-500/50 hover:shadow-lg dark:hover:bg-gray-800/60 transition-all group backdrop-blur-sm">
            <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
              💻
            </div>
            <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Pro Editor</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
              Write code in a full-featured Monaco editor environment with rich syntax highlighting and formatting.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/60 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700/50 hover:border-green-500/50 hover:shadow-lg dark:hover:bg-gray-800/60 transition-all group backdrop-blur-sm">
            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
              🌍
            </div>
            <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Multi-Language</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
              Switch instantly between Javascript, Python, C++, Java, and Go right in the middle of your interview.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/60 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700/50 hover:border-orange-500/50 hover:shadow-lg dark:hover:bg-gray-800/60 transition-all group backdrop-blur-sm">
            <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
              📊
            </div>
            <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Structured Feedback</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
              Automated workflows to capture and review comprehensive candidate feedback after each session.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
