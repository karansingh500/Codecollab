import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;
let disconnectTimer: ReturnType<typeof setTimeout> | null = null;

export const getSocket = (): Socket => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  if (disconnectTimer) {
    clearTimeout(disconnectTimer);
    disconnectTimer = null;
  }

  if (!socket) {
    const url = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:5000';

    socket = io(url, {
      auth: {
        token: token || '',
      },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
  } else {
    socket.auth = { token: token || '' };
  }
  return socket;
};

export const disconnectSocket = (): void => {
  if (socket) {
    if (disconnectTimer) clearTimeout(disconnectTimer);

    // Delay disconnect slightly to avoid dev-mode effect cleanup/re-run churn
    // (e.g., React strict mode + fast refresh) causing rapid disconnect/reconnect.
    disconnectTimer = setTimeout(() => {
      socket?.disconnect();
      socket = null;
      disconnectTimer = null;
    }, 250);
  }
};
