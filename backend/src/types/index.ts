/**
 * User Role Enumeration
 * Defines the possible roles a user can have in the system
 */
export enum UserRole {
  INTERVIEWER = 'INTERVIEWER',
  CANDIDATE = 'CANDIDATE',
}

/**
 * Session State Enumeration
 * Tracks the lifecycle of an interview session
 */
export enum SessionState {
  CREATED = 'CREATED',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
}

/**
 * Programming Language Support
 * Languages available in the Monaco code editor
 */
export enum ProgrammingLanguage {
  JAVASCRIPT = 'javascript',
  TYPESCRIPT = 'typescript',
  PYTHON = 'python',
  JAVA = 'java',
  CPP = 'cpp',
  GO = 'go',
}

/**
 * User Interface
 * Represents a registered user in the system
 */
export interface IUser {
  _id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Interview Session Interface
 * Represents a collaborative coding interview session
 */
export interface ISession {
  _id: string;
  sessionId: string; // Unique identifier for joining
  interviewer: string; // User ID
  candidate?: string; // User ID (optional until someone joins)
  state: SessionState;
  language: ProgrammingLanguage;
  code: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

/**
 * Chat Message Interface
 * Represents a single message in the session chat
 */
export interface IChatMessage {
  _id: string;
  sessionId: string;
  userId: string;
  userName: string;
  message: string;
  timestamp: Date;
}

/**
 * Feedback Interface
 * Structured feedback provided by interviewer to candidate
 */
export interface IFeedback {
  _id: string;
  sessionId: string;
  interviewerId: string;
  candidateId: string;
  ratings: {
    problemSolving: number; // 1-5
    codeQuality: number; // 1-5
    communication: number; // 1-5
  };
  comments: string;
  createdAt: Date;
}

/**
 * JWT Payload Interface
 * Data encoded in authentication tokens
 */
export interface IJWTPayload {
  userId: string;
  email: string;
  role: UserRole;
}

/**
 * Socket User Data
 * Extended socket interface with user authentication data
 */
export interface ISocketUser {
  userId: string;
  userName: string;
  role: UserRole;
  sessionId: string;
}

/**
 * API Response Interface
 * Standardized API response structure
 */
export interface IAPIResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any[];
}

/**
 * Code Update Payload
 * Real-time code synchronization data
 */
export interface ICodeUpdate {
  sessionId: string;
  code: string;
  userId: string;
  timestamp: number;
}

/**
 * Cursor Position
 * Track user cursor in collaborative editor
 */
export interface ICursorPosition {
  sessionId: string;
  userId: string;
  userName: string;
  lineNumber: number;
  column: number;
}

/**
 * Run Code Payload
 * Request payload for executing code in a session
 */
export interface IRunCodePayload {
  sessionId: string;
  language: ProgrammingLanguage;
  code: string;
}

/**
 * Terminal Output Payload
 * Streamed stdout/stderr output for a run
 */
export interface ITerminalOutputPayload {
  sessionId: string;
  runId: string;
  stream: 'stdout' | 'stderr' | 'system';
  data: string;
}

/**
 * Terminal Exit Payload
 * Emitted when a run finishes
 */
export interface ITerminalExitPayload {
  sessionId: string;
  runId: string;
  exitCode: number | null;
  durationMs: number;
}
