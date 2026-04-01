export type UserRole = 'interviewer' | 'candidate';

export type SessionStatus = 'created' | 'active' | 'completed';

export type ProgrammingLanguage =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'java'
  | 'cpp'
  | 'go';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Session {
  _id: string;
  sessionId: string;
  title: string;
  interviewer: User | string;
  candidate?: User | string;
  status: SessionStatus;
  language: ProgrammingLanguage;
  code: string;
  createdAt: string;
  completedAt?: string;
}

export interface ChatMessage {
  userId: string;
  userName: string;
  message: string;
  timestamp: string;
}

export interface Feedback {
  _id: string;
  session: Session | string;
  interviewer: User | string;
  candidate: User | string;
  problemSolving: number;
  codeQuality: number;
  communication: number;
  comments: string;
  createdAt: string;
}

export interface FeedbackStats {
  totalInterviews: number;
  averages: {
    problemSolving: number;
    codeQuality: number;
    communication: number;
    overall: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
