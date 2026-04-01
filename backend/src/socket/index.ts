import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import { verifyToken } from '../utils/jwt';
import {
  ISocketUser,
  ICodeUpdate,
  ICursorPosition,
  IRunCodePayload,
} from '../types';
import { Session, ChatMessage } from '../models';
import logger from '../utils/logger';
import config from '../config';
import {
  runCppDocker,
  runJavaDocker,
  runJavaScript,
  runPythonDocker,
  runPythonLocal,
  runTypeScriptDocker,
} from '../utils/codeRunner';

const runningSessions = new Map<string, boolean>();

/**
 * Socket.IO Server Configuration
 * Handles real-time WebSocket connections for collaborative features
 */

interface AuthenticatedSocket extends Socket {
  user?: ISocketUser;
}

/**
 * Initialize Socket.IO server
 * @param httpServer - HTTP server instance
 * @returns Socket.IO server instance
 */
export const initializeSocketServer = (httpServer: HTTPServer): Server => {
  const io = new Server(httpServer, {
    cors: {
      origin: config.cors.allowedOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  /**
   * Authentication Middleware for Socket.IO
   * Verifies JWT token before allowing connection
   */
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication required'));
      }

      // Verify token
      const decoded = verifyToken(token);

      // Attach user data to socket
      socket.user = {
        userId: decoded.userId,
        userName: '', // Will be populated when joining room
        role: decoded.role,
        sessionId: '',
      };

      next();
    } catch (error: any) {
      logger.error('Socket authentication error:', error);
      next(new Error('Authentication failed'));
    }
  });

  /**
   * Connection Event Handler
   */
  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info(`Socket connected: ${socket.id}`);

    /**
     * JOIN_ROOM Event
     * User joins an interview session room
     */
    socket.on('join-room', async ({ sessionId, userName }) => {
      try {
        if (!socket.user) {
          socket.emit('error', { message: 'Authentication required' });
          return;
        }

        // Validate session exists and user has access
        const session = await Session.findOne({ sessionId: sessionId.toUpperCase() });

        if (!session) {
          socket.emit('error', { message: 'Session not found' });
          return;
        }

        // Check if user is part of session
        const isParticipant =
          session.interviewer === socket.user.userId ||
          session.candidate === socket.user.userId;

        if (!isParticipant) {
          socket.emit('error', { message: 'Access denied' });
          return;
        }

        // Update socket user data
        socket.user.sessionId = sessionId;
        socket.user.userName = userName;

        // Join the room
        socket.join(sessionId);

        // Get room participants count
        const room = io.sockets.adapter.rooms.get(sessionId);
        const participantCount = room ? room.size : 0;

        logger.info(
          `User ${userName} (${socket.user.userId}) joined room ${sessionId}. Total participants: ${participantCount}`
        );

        // Notify room about new user
        io.to(sessionId).emit('user-joined', {
          userId: socket.user.userId,
          userName,
          participantCount,
        });

        // Send current code state to the new joiner
        socket.emit('sync-code', {
          code: session.code,
          language: session.language,
        });

        // Send join confirmation
        socket.emit('room-joined', {
          sessionId,
          participantCount,
        });
      } catch (error: any) {
        logger.error('Join room error:', error);
        socket.emit('error', { message: error.message });
      }
    });

    /**
     * CODE_UPDATE Event
     * Synchronize code changes across participants
     */
    socket.on('code-update', async (data: ICodeUpdate) => {
      try {
        if (!socket.user || !socket.user.sessionId) {
          socket.emit('error', { message: 'Not in a room' });
          return;
        }

        const { code, sessionId } = data;

        // Save to database for persistence
        await Session.findOneAndUpdate(
          { sessionId: sessionId.toUpperCase() },
          { code },
          { new: true }
        );

        // Broadcast to all other users in the room
        socket.to(sessionId).emit('sync-code', {
          code,
          userId: socket.user.userId,
          userName: socket.user.userName,
          timestamp: Date.now(),
        });
      } catch (error: any) {
        logger.error('Code update error:', error);
        socket.emit('error', { message: 'Failed to update code' });
      }
    });

    /**
     * CURSOR_UPDATE Event
     * Synchronize cursor positions for collaborative awareness
     */
    socket.on('cursor-update', (data: ICursorPosition) => {
      try {
        if (!socket.user || !socket.user.sessionId) {
          return;
        }

        const { sessionId, lineNumber, column } = data;

        // Broadcast cursor position to others
        socket.to(sessionId).emit('cursor-moved', {
          userId: socket.user.userId,
          userName: socket.user.userName,
          lineNumber,
          column,
        });
      } catch (error: any) {
        logger.error('Cursor update error:', error);
      }
    });

    /**
     * SEND_MESSAGE Event
     * Send chat message in session
     */
    socket.on('send-message', async ({ sessionId, message }) => {
      try {
        if (!socket.user) {
          socket.emit('error', { message: 'Authentication required' });
          return;
        }

        // Validate message
        if (!message || message.trim().length === 0) {
          socket.emit('error', { message: 'Message cannot be empty' });
          return;
        }

        if (message.length > 1000) {
          socket.emit('error', { message: 'Message too long' });
          return;
        }

        // Save message to database
        const chatMessage = new ChatMessage({
          sessionId,
          userId: socket.user.userId,
          userName: socket.user.userName,
          message: message.trim(),
          timestamp: new Date(),
        });

        await chatMessage.save();

        // Broadcast message to all users in room
        io.to(sessionId).emit('receive-message', {
          _id: chatMessage._id,
          userId: socket.user.userId,
          userName: socket.user.userName,
          message: chatMessage.message,
          timestamp: chatMessage.timestamp,
        });

        logger.info(`Message sent in room ${sessionId} by ${socket.user.userName}`);
      } catch (error: any) {
        logger.error('Send message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    /**
     * LANGUAGE_CHANGE Event
     * Update programming language for the session
     */
    socket.on('language-change', async ({ sessionId, language }) => {
      try {
        if (!socket.user) {
          return;
        }

        // Update session language
        await Session.findOneAndUpdate(
          { sessionId: sessionId.toUpperCase() },
          { language }
        );

        // Broadcast to all users
        io.to(sessionId).emit('language-changed', {
          language,
          userId: socket.user.userId,
        });

        logger.info(`Language changed to ${language} in session ${sessionId}`);
      } catch (error: any) {
        logger.error('Language change error:', error);
      }
    });

    /**
     * RUN_CODE Event
     * Execute code and stream output to the session room
     */
    socket.on('run-code', async (payload: IRunCodePayload) => {
      const sessionId = payload?.sessionId;
      const runId = `${Date.now()}-${socket.id}`;

      try {
        if (!socket.user) {
          socket.emit('error', { message: 'Authentication required' });
          return;
        }

        if (!sessionId) {
          socket.emit('error', { message: 'sessionId is required' });
          return;
        }

        if (!socket.user.sessionId || socket.user.sessionId !== sessionId) {
          socket.emit('error', { message: 'Not in this room' });
          return;
        }

        const enabledByDefault = config.env === 'development' ? 'true' : 'false';
        const enabled = (process.env.CODE_EXECUTION_ENABLED ?? enabledByDefault).toLowerCase() === 'true';
        if (!enabled) {
          io.to(sessionId).emit('terminal-start', { sessionId, runId });
          io.to(sessionId).emit('terminal-output', {
            sessionId,
            runId,
            stream: 'system',
            data: 'Code execution is disabled on this server.\n',
          });
          io.to(sessionId).emit('terminal-exit', { sessionId, runId, exitCode: 1, durationMs: 0 });
          return;
        }

        if (runningSessions.get(sessionId)) {
          socket.emit('error', { message: 'A run is already in progress for this session' });
          return;
        }
        runningSessions.set(sessionId, true);

        // Validate session + access (defense-in-depth)
        const session = await Session.findOne({ sessionId: sessionId.toUpperCase() });
        if (!session) {
          socket.emit('error', { message: 'Session not found' });
          return;
        }
        const isParticipant =
          session.interviewer === socket.user.userId ||
          session.candidate === socket.user.userId;
        if (!isParticipant) {
          socket.emit('error', { message: 'Access denied' });
          return;
        }

        const runtime = (process.env.CODE_EXECUTION_RUNTIME ?? 'local').toLowerCase();
        const pythonImage = process.env.DOCKER_PYTHON_IMAGE ?? 'python:3.11-alpine';
        const nodeImage = process.env.DOCKER_NODE_IMAGE ?? 'node:20-alpine';
        const javaImage = process.env.DOCKER_JAVA_IMAGE ?? 'eclipse-temurin:21-jdk-alpine';
        const cppImage = process.env.DOCKER_CPP_IMAGE ?? 'gcc:13';

        const localTimeoutMs = Number.parseInt(process.env.CODE_EXECUTION_TIMEOUT_MS ?? '5000', 10);
        const dockerTimeoutMs = Number.parseInt(process.env.CODE_EXECUTION_DOCKER_TIMEOUT_MS ?? '60000', 10);

        const emitStdout = (data: string) =>
          io.to(sessionId).emit('terminal-output', { sessionId, runId, stream: 'stdout', data });
        const emitStderr = (data: string) =>
          io.to(sessionId).emit('terminal-output', { sessionId, runId, stream: 'stderr', data });

        io.to(sessionId).emit('terminal-start', { sessionId, runId });

        let result;
        if (payload.language === 'javascript') {
          io.to(sessionId).emit('terminal-output', {
            sessionId,
            runId,
            stream: 'system',
            data: 'Running JavaScript...\n\n',
          });
          result = await runJavaScript({
            code: payload.code,
            timeoutMs: Number.isFinite(localTimeoutMs) ? localTimeoutMs : 5000,
            onStdout: emitStdout,
            onStderr: emitStderr,
          });
        } else if (payload.language === 'python') {
          io.to(sessionId).emit('terminal-output', {
            sessionId,
            runId,
            stream: 'system',
            data: `Running Python (${runtime})...\n\n`,
          });

          if (runtime === 'docker') {
            result = await runPythonDocker({
              code: payload.code,
              image: pythonImage,
              timeoutMs: Number.isFinite(dockerTimeoutMs) ? dockerTimeoutMs : 60000,
              onStdout: emitStdout,
              onStderr: emitStderr,
            });
          } else {
            result = await runPythonLocal({
              code: payload.code,
              timeoutMs: Number.isFinite(localTimeoutMs) ? localTimeoutMs : 5000,
              onStdout: emitStdout,
              onStderr: emitStderr,
            });
          }
        } else if (payload.language === 'typescript') {
          if (runtime !== 'docker') {
            io.to(sessionId).emit('terminal-output', {
              sessionId,
              runId,
              stream: 'system',
              data: 'TypeScript execution requires CODE_EXECUTION_RUNTIME=docker.\n',
            });
            io.to(sessionId).emit('terminal-exit', { sessionId, runId, exitCode: 1, durationMs: 0 });
            return;
          }

          io.to(sessionId).emit('terminal-output', {
            sessionId,
            runId,
            stream: 'system',
            data: 'Running TypeScript (docker)...\n\n',
          });

          result = await runTypeScriptDocker({
            code: payload.code,
            image: nodeImage,
            timeoutMs: Number.isFinite(dockerTimeoutMs) ? dockerTimeoutMs : 60000,
            onStdout: emitStdout,
            onStderr: emitStderr,
          });
        } else if (payload.language === 'java') {
          if (runtime !== 'docker') {
            io.to(sessionId).emit('terminal-output', {
              sessionId,
              runId,
              stream: 'system',
              data: 'Java execution requires CODE_EXECUTION_RUNTIME=docker.\n',
            });
            io.to(sessionId).emit('terminal-exit', { sessionId, runId, exitCode: 1, durationMs: 0 });
            return;
          }

          io.to(sessionId).emit('terminal-output', {
            sessionId,
            runId,
            stream: 'system',
            data: 'Running Java (docker)...\n\n',
          });

          result = await runJavaDocker({
            code: payload.code,
            image: javaImage,
            timeoutMs: Number.isFinite(dockerTimeoutMs) ? dockerTimeoutMs : 60000,
            onStdout: emitStdout,
            onStderr: emitStderr,
          });
        } else if (payload.language === 'cpp') {
          if (runtime !== 'docker') {
            io.to(sessionId).emit('terminal-output', {
              sessionId,
              runId,
              stream: 'system',
              data: 'C++ execution requires CODE_EXECUTION_RUNTIME=docker.\n',
            });
            io.to(sessionId).emit('terminal-exit', { sessionId, runId, exitCode: 1, durationMs: 0 });
            return;
          }

          io.to(sessionId).emit('terminal-output', {
            sessionId,
            runId,
            stream: 'system',
            data: 'Running C++ (docker)...\n\n',
          });

          result = await runCppDocker({
            code: payload.code,
            image: cppImage,
            timeoutMs: Number.isFinite(dockerTimeoutMs) ? dockerTimeoutMs : 60000,
            onStdout: emitStdout,
            onStderr: emitStderr,
          });
        } else {
          io.to(sessionId).emit('terminal-output', {
            sessionId,
            runId,
            stream: 'system',
            data: `Unsupported language: ${String(payload.language)}. Supported: javascript, typescript, python, java, cpp.\n`,
          });
          io.to(sessionId).emit('terminal-exit', { sessionId, runId, exitCode: 1, durationMs: 0 });
          return;
        }

        io.to(sessionId).emit('terminal-exit', {
          sessionId,
          runId,
          exitCode: result.exitCode,
          durationMs: result.durationMs,
        });
      } catch (error: any) {
        logger.error('Run code error:', error);
        if (sessionId) {
          io.to(sessionId).emit('terminal-output', {
            sessionId,
            runId,
            stream: 'system',
            data: `Runner error: ${error?.message || 'unknown'}\n`,
          });
        }
        socket.emit('error', { message: error?.message || 'Failed to run code' });
      } finally {
        if (sessionId) runningSessions.delete(sessionId);
      }
    });

    /**
     * LEAVE_ROOM Event
     * User explicitly leaves a room
     */
    socket.on('leave-room', ({ sessionId }) => {
      if (!socket.user) {
        return;
      }

      socket.leave(sessionId);

      const room = io.sockets.adapter.rooms.get(sessionId);
      const participantCount = room ? room.size : 0;

      // Notify others
      socket.to(sessionId).emit('user-left', {
        userId: socket.user.userId,
        userName: socket.user.userName,
        participantCount,
      });

      logger.info(`User ${socket.user.userName} left room ${sessionId}`);
    });

    /**
     * DISCONNECT Event
     * Socket disconnects
     */
    socket.on('disconnect', () => {
      if (socket.user && socket.user.sessionId) {
        const sessionId = socket.user.sessionId;
        const room = io.sockets.adapter.rooms.get(sessionId);
        const participantCount = room ? room.size : 0;

        // Notify room about user leaving
        socket.to(sessionId).emit('user-left', {
          userId: socket.user.userId,
          userName: socket.user.userName,
          participantCount,
        });

        logger.info(`Socket disconnected: ${socket.id} (${socket.user.userName})`);
      } else {
        logger.info(`Socket disconnected: ${socket.id}`);
      }
    });

    /**
     * ERROR Event Handler
     */
    socket.on('error', (error) => {
      logger.error('Socket error:', error);
    });
  });

  logger.info('✅ Socket.IO server initialized');

  return io;
};

export default initializeSocketServer;
