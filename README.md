# 🚀 CodeCollab - Real-Time Collaborative Coding Interview Platform

<div align="center">

![CodeCollab](https://img.shields.io/badge/CodeCollab-Production_Ready-blue?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![Node.js](https://img.shields.io/badge/Node.js-Express-green?style=for-the-badge&logo=node.js)
![TypeScript](https://img.shields.io/badge/TypeScript-100%25-blue?style=for-the-badge&logo=typescript)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green?style=for-the-badge&logo=mongodb)

**A production-ready full-stack application for real-time collaborative coding interviews**

[Features](#-features) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [Architecture](#-architecture)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [WebSocket Events](#-websocket-events)
- [Security](#-security)
- [Development](#-development)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

**CodeCollab** is a sophisticated real-time collaborative coding interview platform that enables:

- **Interviewers** to conduct technical interviews with live code collaboration
- **Candidates** to practice and improve their interview skills in realistic environments
- **Real-time synchronization** of code, chat, and cursor positions
- **Structured feedback** system for post-interview evaluation

### Why CodeCollab?

✅ **Production-Ready**: Built with enterprise-level architecture and best practices  
✅ **Scalable**: WebSocket-based real-time communication with room isolation  
✅ **Secure**: JWT authentication, bcrypt password hashing, rate limiting  
✅ **Type-Safe**: 100% TypeScript on both frontend and backend  
✅ **Modern Stack**: Next.js 14 (App Router), Node.js, MongoDB, Socket.IO  

---

## ✨ Features

### 🎨 Core Features

#### 1. **Real-Time Collaborative Code Editor**
- Monaco Editor (VS Code's editor)
- Syntax highlighting for 6+ programming languages
- Live code synchronization across all participants
- Cursor position tracking
- Auto-save functionality
- Debounced updates to prevent network flooding

#### 2. **Role-Based Access Control**
- **Interviewer Role**: Create sessions, complete sessions, submit feedback
- **Candidate Role**: Join sessions, receive feedback, view statistics
- Secure role validation on both frontend and backend

#### 3. **Session Management**
- Create interview sessions with unique 6-character codes
- Join sessions using session IDs
- Track session states: CREATED → ACTIVE → COMPLETED
- View session history and past interviews
- Complete sessions (interviewer-only)

#### 4. **Real-Time Chat**
- Instant messaging within interview sessions
- Message persistence in database
- User avatars with color-coded identials
- Timestamp display
- Auto-scroll to latest messages

#### 5. **Structured Feedback System**
- Interviewer submits ratings (1-5) on:
  - Problem Solving
  - Code Quality
  - Communication
- Detailed comments (10-2000 characters)
- View all received feedback
- Candidate statistics and averages

#### 6. **User Authentication**
- Secure JWT-based authentication
- bcrypt password hashing (12 salt rounds)
- Protected routes on frontend and backend
- Automatic token refresh handling
- Session persistence

### 🔒 Security Features

- **Helmet.js** - Security headers
- **CORS** - Controlled cross-origin access
- **Rate Limiting** - Prevent API abuse (100 req/15min)
- **Input Validation** - express-validator on all inputs
- **SQL Injection Prevention** - Mongoose parameterized queries
- **XSS Protection** - Input sanitization
- **Authentication Middleware** - JWT verification on protected routes
- **WebSocket Authentication** - Token-based Socket.IO auth

### 📊 Advanced Features

- **User Presence Indicators** - See who's in the session
- **Language Switching** - Change programming language on the fly
- **Session History** - View all past interview sessions
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Error Handling** - Comprehensive error handling and user feedback
- **Logging** - Winston logger with file rotation
- **Graceful Shutdown** - Proper cleanup on server shutdown

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|------------|---------|
| **Next.js 14** | React framework with App Router |
| **TypeScript** | Type-safe JavaScript |
| **Tailwind CSS** | Utility-first CSS framework |
| **Zustand** | Lightweight state management |
| **Monaco Editor** | VS Code's code editor |
| **Socket.IO Client** | Real-time WebSocket communication |
| **Axios** | HTTP client with interceptors |
| **React Hot Toast** | Toast notifications |

### Backend

| Technology | Purpose |
|------------|---------|
| **Node.js** | JavaScript runtime |
| **Express.js** | Web application framework |
| **TypeScript** | Type-safe JavaScript |
| **Socket.IO** | WebSocket server |
| **MongoDB** | NoSQL database |
| **Mongoose** | MongoDB ODM |
| **JWT** | Authentication tokens |
| **bcrypt** | Password hashing |
| **Winston** | Logging framework |
| **Helmet** | Security middleware |

---

## 🏗️ Architecture

### System Architecture

```
┌─────────────────┐         ┌─────────────────┐
│                 │         │                 │
│   Next.js App   │◄───────►│  Express API    │
│   (Frontend)    │  REST   │   (Backend)     │
│                 │         │                 │
└────────┬────────┘         └────────┬────────┘
         │                           │
         │ WebSocket                 │
         │ (Socket.IO)               │
         │                           │
         └───────────┬───────────────┘
                     │
                     ▼
         ┌───────────────────────┐
         │   MongoDB Database    │
         │  - Users              │
         │  - Sessions           │
         │  - Chat Messages      │
         │  - Feedback           │
         └───────────────────────┘
```

### Data Flow

**Authentication Flow:**
```
User → Register/Login → JWT Token → LocalStorage → Axios Interceptor → API Requests
```

**Real-Time Collaboration Flow:**
```
User Types → Debounce (300ms) → WebSocket Emit → Server Broadcast → Other Users Update
```

**Session Flow:**
```
Create Session → Generate ID → Join Room → Sync State → Collaborate → Complete → Feedback
```

---

## 🚀 Quick Start

### Prerequisites

Ensure you have the following installed:

- **Node.js**: v18 or higher ([Download](https://nodejs.org/))
- **MongoDB**: v6 or higher ([Download](https://www.mongodb.com/try/download/community))
- **npm** or **yarn**: Package manager
- **Git**: Version control

### Installation Steps

#### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd webdev
```

#### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
# Required: MONGODB_URI, JWT_SECRET

# Start MongoDB (if not running)
mongod

# Run the backend server
npm run dev
```

Backend will run on **http://localhost:5000**

#### 3. Frontend Setup

```bash
# Navigate to frontend directory (from root)
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local

# Edit .env.local with backend URL (default is fine for local dev)

# Run the frontend server
npm run dev
```

Frontend will run on **http://localhost:3000**

#### 4. Access the Application

Open your browser and navigate to:
- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5000](http://localhost:5000)
- **Health Check**: [http://localhost:5000/health](http://localhost:5000/health)

---

## 📁 Project Structure

```
webdev/
├── backend/                    # Node.js + Express backend
│   ├── src/
│   │   ├── config/             # Configuration files
│   │   ├── controllers/        # Route controllers
│   │   ├── middlewares/        # Express middlewares
│   │   ├── models/             # Mongoose models
│   │   ├── routes/             # API routes
│   │   ├── services/           # Business logic
│   │   ├── socket/             # Socket.IO logic
│   │   ├── types/              # TypeScript types
│   │   ├── utils/              # Utility functions
│   │   ├── app.ts              # Express app config
│   │   └── server.ts           # Server entry point
│   ├── dist/                   # Compiled JavaScript
│   ├── logs/                   # Log files
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md
│
├── frontend/                   # Next.js frontend
│   ├── src/
│   │   ├── app/                # Next.js pages (App Router)
│   │   ├── components/         # React components
│   │   ├── lib/                # API clients
│   │   ├── store/              # Zustand stores
│   │   ├── types/              # TypeScript types
│   │   └── utils/              # Utility functions
│   ├── public/                 # Static assets
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── next.config.js
│   └── README.md
│
└── README.md                   # This file
```

---

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |
| GET | `/api/auth/verify` | Verify token | Yes |

### Session Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/sessions` | Create session | Yes |
| POST | `/api/sessions/join` | Join session | Yes |
| GET | `/api/sessions/:id` | Get session details | Yes |
| GET | `/api/sessions/my-sessions` | Get user sessions | Yes |
| POST | `/api/sessions/:id/complete` | Complete session | Yes (Interviewer) |

### Feedback Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/feedback/:sessionId` | Submit feedback | Yes (Interviewer) |
| GET | `/api/feedback/:sessionId` | Get feedback | Yes |
| GET | `/api/feedback/my-feedback` | Get all feedback | Yes |
| GET | `/api/feedback/stats` | Get statistics | Yes |

---

## 🔌 WebSocket Events

### Client → Server Events

```typescript
// Join a session room
socket.emit('join-room', { sessionId, userName });

// Send code update
socket.emit('code-update', { sessionId, code, userId });

// Send chat message
socket.emit('send-message', { sessionId, message });

// Change language
socket.emit('language-change', { sessionId, language });

// Leave room
socket.emit('leave-room', { sessionId });
```

### Server → Client Events

```typescript
// Room joined confirmation
socket.on('room-joined', ({ sessionId, participantCount }));

// User joined
socket.on('user-joined', ({ userId, userName, participantCount }));

// User left
socket.on('user-left', ({ userId, userName, participantCount }));

// Code synchronized
socket.on('sync-code', ({ code, userId, userName, timestamp }));

// Receive chat message
socket.on('receive-message', ({ userId, userName, message, timestamp }));

// Language changed
socket.on('language-changed', ({ language, userId }));

// Error occurred
socket.on('error', ({ message }));
```

---

## 🔒 Security

### Implemented Security Measures

1. **Authentication**
   - JWT tokens with expiration
   - bcrypt password hashing (12 rounds)
   - Secure token storage (localStorage)
   - Token verification on every protected route

2. **Authorization**
   - Role-based access control
   - Session participant validation
   - Interviewer-only actions (complete session, submit feedback)

3. **API Security**
   - Helmet.js for security headers
   - CORS with whitelisted origins
   - Rate limiting (100 requests per 15 minutes)
   - Input validation with express-validator
   - Input sanitization

4. **WebSocket Security**
   - Token-based authentication
   - Room-based isolation
   - User verification before joining

5. **Database Security**
   - Mongoose schema validation
   - Parameterized queries (prevents SQL injection)
   - Index optimization
   - Data sanitization

6. **Password Security**
   - Minimum 6 characters
   - Hashed with bcrypt
   - Never returned in API responses
   - Password excluded by default in Mongoose queries

---

## 💻 Development

### Backend Development

```bash
cd backend

# Run in development mode (with hot reload)
npm run dev

# Build TypeScript
npm run build

# Run production build
npm start

# Run linter
npm run lint

# Format code
npm run format
```

### Frontend Development

```bash
cd frontend

# Run in development mode
npm run dev

# Build production bundle
npm run build

# Run production build
npm start

# Type check
npm run type-check

# Lint code
npm run lint
```

### Environment Variables

#### Backend (.env)

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/codecollab
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=7d
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
ALLOWED_ORIGINS=http://localhost:3000
```

#### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_WS_URL=http://localhost:5000
```

---

## 🚢 Deployment

### Backend Deployment

**Recommended Platforms:**
- Heroku
- Railway
- DigitalOcean
- AWS EC2
- Google Cloud Run

**Steps:**

1. Set environment variables in your platform
2. Ensure MongoDB is accessible (MongoDB Atlas recommended)
3. Build the TypeScript code: `npm run build`
4. Start with: `npm start`
5. Use PM2 for process management in production

**Example with PM2:**
```bash
npm install -g pm2
pm2 start dist/server.js --name codecollab-api
pm2 save
pm2 startup
```

### Frontend Deployment

**Recommended Platforms:**
- Vercel (easiest for Next.js)
- Netlify
- Railway
- AWS Amplify

**Steps for Vercel:**

1. Connect your Git repository
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push

```bash
# Or deploy manually
npm install -g vercel
vercel --prod
```

### Database

**MongoDB Atlas** (Recommended for production):

1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Whitelist IP addresses or use 0.0.0.0/0 for all IPs
4. Get connection string and update `MONGODB_URI`

---

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

### Code Style

- **Language**: TypeScript only
- **Linting**: Follow ESLint rules
- **Formatting**: Use Prettier
- **Comments**: Document complex logic
- **Types**: No `any` types, use proper interfaces

### Pull Request Process

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Coding Standards

- Write clean, readable code
- Add comments for complex logic
- Follow existing patterns
- Write meaningful commit messages
- Test your changes thoroughly

---

## 📝 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2026 CodeCollab

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 Acknowledgments

- **Monaco Editor** - Microsoft's code editor
- **Socket.IO** - Real-time communication
- **Next.js Team** - Amazing React framework
- **Tailwind CSS** - Utility-first CSS framework

---

## 📧 Support

For questions or issues:

1. Check the [documentation](#-documentation)
2. Search existing issues
3. Create a new issue with detailed information

---

<div align="center">

**Built with ❤️ using modern technologies**

**Happy Coding! 🚀**

</div>
