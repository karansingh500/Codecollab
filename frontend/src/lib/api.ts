import type { ApiResponse, Feedback, FeedbackStats, Session, User, UserRole, ProgrammingLanguage, ChatMessage } from '@/types';

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  private normalizeRole(role: unknown): UserRole {
    if (role === 'INTERVIEWER' || role === 'interviewer') return 'interviewer';
    return 'candidate';
  }

  private normalizeStatus(status: unknown): Session['status'] {
    if (status === 'ACTIVE' || status === 'active') return 'active';
    if (status === 'COMPLETED' || status === 'completed') return 'completed';
    return 'created';
  }

  private normalizeLanguage(language: unknown): ProgrammingLanguage {
    const lang = String(language || 'javascript').toLowerCase();
    if (lang === 'typescript') return 'typescript';
    if (lang === 'python') return 'python';
    if (lang === 'java') return 'java';
    if (lang === 'cpp' || lang === 'c++') return 'cpp';
    if (lang === 'go') return 'go';
    return 'javascript';
  }

  private asRecord(value: unknown): Record<string, unknown> {
    return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
  }

  private asString(value: unknown): string | undefined {
    return typeof value === 'string' ? value : undefined;
  }

  private normalizeUser(raw: unknown): User {
    const obj = this.asRecord(raw);
    return {
      id:
        this.asString(obj['id']) ||
        this.asString(obj['_id']) ||
        this.asString(obj['userId']) ||
        '',
      name: this.asString(obj['name']) || '',
      email: this.asString(obj['email']) || '',
      role: this.normalizeRole(obj['role']),
    };
  }

  private normalizeSession(raw: unknown): Session {
    const obj = this.asRecord(raw);
    const interviewerRaw = obj['interviewer'];
    const candidateRaw = obj['candidate'];
    const interviewer: string | User =
      typeof interviewerRaw === 'object' && interviewerRaw !== null
        ? this.normalizeUser(interviewerRaw)
        : this.asString(interviewerRaw) || '';
    const candidate: string | User | undefined =
      typeof candidateRaw === 'object' && candidateRaw !== null
        ? this.normalizeUser(candidateRaw)
        : this.asString(candidateRaw);

    return {
      _id: this.asString(obj['_id']) || this.asString(obj['id']) || '',
      sessionId: this.asString(obj['sessionId']) || '',
      title: this.asString(obj['title']) || '',
      interviewer,
      candidate,
      status: this.normalizeStatus(obj['status'] ?? obj['state']),
      language: this.normalizeLanguage(obj['language']),
      code: this.asString(obj['code']) || '',
      createdAt: this.asString(obj['createdAt']) || '',
      completedAt: this.asString(obj['completedAt']),
    };
  }

  private normalizeChatMessages(raw: unknown): ChatMessage[] {
    const items = Array.isArray(raw) ? raw : [];
    return items.map((m) => {
      const msg = this.asRecord(m);
      const user = this.asRecord(msg['user']);

      return {
        userId: this.asString(msg['userId']) || this.asString(user['_id']) || '',
        userName: this.asString(msg['userName']) || this.asString(user['name']) || 'Unknown',
        message: this.asString(msg['message']) || '',
        timestamp: this.asString(msg['timestamp']) || this.asString(msg['createdAt']) || new Date().toISOString(),
      };
    });
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const url = `${this.baseUrl}${endpoint}`;

    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });

    const text = await res.text();
    const json: unknown = text ? JSON.parse(text) : null;

    if (!res.ok) {
      const j = this.asRecord(json);
      const message = this.asString(j['message']) || this.asString(j['error']) || 'Request failed';
      throw new Error(message);
    }

    return json as T;
  }

  async register(data: { name: string; email: string; password: string; role: UserRole }): Promise<{ token: string; user: User }> {
    const payload = { ...data, role: data.role.toUpperCase() };
    const res = await this.request<ApiResponse<{ token: string; user: unknown }>>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { token: res.data.token, user: this.normalizeUser(res.data.user) };
  }

  async login(data: { email: string; password: string }): Promise<{ token: string; user: User }> {
    const res = await this.request<ApiResponse<{ token: string; user: unknown }>>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return { token: res.data.token, user: this.normalizeUser(res.data.user) };
  }

  async getMe(): Promise<User> {
    const res = await this.request<ApiResponse<unknown>>('/api/auth/me', { method: 'GET' });
    return this.normalizeUser(res.data);
  }

  async createSession(data: { title: string; language?: ProgrammingLanguage }): Promise<Session> {
    const res = await this.request<ApiResponse<unknown>>('/api/sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return this.normalizeSession(res.data);
  }

  async joinSession(sessionId: string): Promise<Session> {
    const res = await this.request<ApiResponse<unknown>>('/api/sessions/join', {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    });
    return this.normalizeSession(res.data);
  }

  async getSession(sessionId: string): Promise<{ session: Session; messages: ChatMessage[] }> {
    const res = await this.request<ApiResponse<unknown>>(`/api/sessions/${sessionId}`, { method: 'GET' });
    const data = this.asRecord(res.data);
    const session = this.normalizeSession(data['session'] ?? res.data);
    const messages = this.normalizeChatMessages(data['messages'] ?? data['chat'] ?? []);
    return { session, messages };
  }

  async getMySessions(): Promise<Session[]> {
    const res = await this.request<ApiResponse<unknown>>('/api/sessions/my-sessions', { method: 'GET' });
    const items = Array.isArray(res.data) ? res.data : [];
    return items.map((s) => this.normalizeSession(s));
  }

  async completeSession(sessionId: string): Promise<Session> {
    const res = await this.request<ApiResponse<unknown>>(`/api/sessions/${sessionId}/complete`, { method: 'POST' });
    return this.normalizeSession(res.data);
  }

  async submitFeedback(
    sessionId: string,
    data: { problemSolving: number; codeQuality: number; communication: number; comments: string }
  ): Promise<Feedback> {
    const res = await this.request<ApiResponse<Feedback>>(`/api/feedback/${sessionId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  }

  async getSessionFeedback(sessionId: string): Promise<Feedback | null> {
    const res = await this.request<ApiResponse<Feedback | null>>(`/api/feedback/${sessionId}`, { method: 'GET' });
    return res.data;
  }

  async getMyFeedback(): Promise<Feedback[]> {
    const res = await this.request<ApiResponse<Feedback[]>>('/api/feedback/my-feedback', { method: 'GET' });
    return res.data;
  }

  async getStats(): Promise<FeedbackStats> {
    const res = await this.request<ApiResponse<FeedbackStats>>('/api/feedback/stats', { method: 'GET' });
    return res.data;
  }
}

export const api = new ApiClient();
export type { ApiClient };
