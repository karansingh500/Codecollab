# CodeCollab Backend API

Production-ready backend server for CodeCollab - A real-time collaborative coding interview platform.

## 🏗️ Architecture

- **Framework**: Node.js + Express + TypeScript
- **Database**: MongoDB with Mongoose
- **Real-time**: Socket.IO for WebSocket connections
- **Authentication**: JWT-based auth with bcrypt password hashing
- **Security**: Helmet, CORS, Rate Limiting
- **Logging**: Winston for structured logging

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration & database setup
│   ├── controllers/     # Request handlers
│   ├── middlewares/     # Authentication, validation, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic layer
│   ├── socket/          # Socket.IO real-time logic
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Helper functions & utilities
│   ├── app.ts           # Express app configuration
│   └── server.ts        # Server entry point
├── dist/                # Compiled JavaScript (generated)
├── logs/                # Log files (generated)
└── package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- npm or yarn

### Installation

1. **Install dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```

3. **Edit `.env` file** with your configuration:
   ```env
   NODE_ENV=development
   PORT=5000
   CLIENT_URL=http://localhost:3000
   MONGODB_URI=mongodb://localhost:27017/codecollab
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRES_IN=7d
   ```

4. **Start MongoDB**:
   ```bash
   # Using MongoDB service
   mongod
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

5. **Run the server**:
   ```bash
   # Development mode with hot reload
   npm run dev
   
   # Production build
   npm run build
   npm start
   ```

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user profile | Yes |
| GET | `/api/auth/verify` | Verify JWT token | Yes |

### Sessions

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/sessions` | Create new session | Yes |
| POST | `/api/sessions/join` | Join existing session | Yes |
| GET | `/api/sessions/:sessionId` | Get session details | Yes |
| GET | `/api/sessions/my-sessions` | Get user's sessions | Yes |
| POST | `/api/sessions/:sessionId/complete` | Complete session | Yes |

### Feedback

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/feedback/:sessionId` | Submit feedback | Yes (Interviewer) |
| GET | `/api/feedback/:sessionId` | Get session feedback | Yes |
| GET | `/api/feedback/my-feedback` | Get all user feedback | Yes |
| GET | `/api/feedback/stats` | Get candidate statistics | Yes |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health status |
| GET | `/` | API information |

## 🔌 WebSocket Events

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `join-room` | `{ sessionId, userName }` | Join interview session |
| `leave-room` | `{ sessionId }` | Leave session |
| `code-update` | `{ sessionId, code }` | Update code in editor |
| `cursor-update` | `{ sessionId, lineNumber, column }` | Update cursor position |
| `send-message` | `{ sessionId, message }` | Send chat message |
| `language-change` | `{ sessionId, language }` | Change programming language |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `room-joined` | `{ sessionId, participantCount }` | Confirmation of joining |
| `user-joined` | `{ userId, userName, participantCount }` | User joined room |
| `user-left` | `{ userId, userName, participantCount }` | User left room |
| `sync-code` | `{ code, userId, userName, timestamp }` | Code synchronized |
| `cursor-moved` | `{ userId, userName, lineNumber, column }` | Cursor moved |
| `receive-message` | `{ userId, userName, message, timestamp }` | New chat message |
| `language-changed` | `{ language, userId }` | Language changed |
| `error` | `{ message }` | Error occurred |

## 🔒 Authentication

All protected routes require a JWT token in the Authorization header:

```http
Authorization: Bearer <your-jwt-token>
```

Socket.IO connections also require authentication:

```javascript
const socket = io('http://localhost:5000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

## 🗄️ Database Models

### User
- `email`: Unique email address
- `password`: Hashed password (bcrypt)
- `name`: User's full name
- `role`: INTERVIEWER or CANDIDATE

### Session
- `sessionId`: 6-character unique code
- `interviewer`: Reference to User
- `candidate`: Reference to User (optional)
- `state`: CREATED, ACTIVE, or COMPLETED
- `language`: Programming language
- `code`: Current code content

### ChatMessage
- `sessionId`: Reference to Session
- `userId`: Reference to User
- `userName`: User's name
- `message`: Message content
- `timestamp`: Message time

### Feedback
- `sessionId`: Reference to Session
- `interviewerId`: Reference to User
- `candidateId`: Reference to User
- `ratings`: { problemSolving, codeQuality, communication }
- `comments`: Detailed feedback

## 🛡️ Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Rate Limiting**: Prevents API abuse
- **Helmet**: Security headers
- **CORS**: Controlled cross-origin access
- **Input Validation**: express-validator for request validation
- **Error Handling**: Centralized error handling middleware

## 📊 Logging

Winston logger with multiple levels:
- **error**: Error messages
- **warn**: Warning messages
- **info**: General information
- **debug**: Debug information (development only)

Logs are stored in:
- `logs/error.log`: Error logs
- `logs/combined.log`: All logs
- `logs/exceptions.log`: Uncaught exceptions
- `logs/rejections.log`: Unhandled rejections

## 🧪 Development

```bash
# Run in development mode with auto-reload
npm run dev

# Build TypeScript
npm run build

# Run linter
npm run lint

# Format code
npm run format
```

## 📦 Production Deployment

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Set environment to production**:
   ```env
   NODE_ENV=production
   ```

3. **Start the server**:
   ```bash
   npm start
   ```

4. **Use a process manager** (recommended):
   ```bash
   # Using PM2
   pm2 start dist/server.js --name codecollab-api
   
   # Or using systemd, Docker, etc.
   ```

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | development |
| `PORT` | Server port | 5000 |
| `CLIENT_URL` | Frontend URL | http://localhost:3000 |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/codecollab |
| `JWT_SECRET` | JWT signing secret | (required) |
| `JWT_EXPIRES_IN` | Token expiration time | 7d |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | 900000 (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100 |
| `ALLOWED_ORIGINS` | CORS allowed origins | http://localhost:3000 |

## 🤝 Contributing

This is a production-ready codebase. Follow these guidelines:

1. **Code Style**: Follow ESLint and Prettier rules
2. **Type Safety**: Use TypeScript types everywhere
3. **Error Handling**: Always handle errors properly
4. **Logging**: Use logger instead of console.log
5. **Comments**: Document complex logic
6. **Security**: Never commit secrets or credentials

## 📄 License

MIT License
