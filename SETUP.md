# 🚀 Quick Setup Guide - CodeCollab

This guide will help you get CodeCollab up and running in **less than 10 minutes**.

---

## ✅ Prerequisites Checklist

Before starting, ensure you have:

- [ ] **Node.js** (v18+) - [Download](https://nodejs.org/)
- [ ] **MongoDB** (v6+) - [Download](https://www.mongodb.com/try/download/community) OR use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free cloud database)
- [ ] **Git** - [Download](https://git-scm.com/)
- [ ] A code editor (VS Code recommended)
- [ ] Terminal/Command Prompt

---

## 📦 Step 1: Get the Code

```bash
# Clone the repository
git clone <your-repo-url>

# Enter the project directory
cd webdev
```

---

## 🗄️ Step 2: Setup MongoDB

Choose **ONE** of the following options:

### Option A: Local MongoDB (Recommended for Development)

```bash
# Start MongoDB service
# On Windows:
mongod

# On Mac (with Homebrew):
brew services start mongodb-community

# On Linux:
sudo systemctl start mongod
```

Your MongoDB will be running at: `mongodb://localhost:27017`

### Option B: MongoDB Atlas (Cloud Database)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (Free tier M0)
4. Click "Connect" → "Connect your application"
5. Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
6. Replace `<password>` with your actual password

---

## ⚙️ Step 3: Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies (this might take a minute)
npm install

# Create environment file
cp .env.example .env
```

Now edit the `.env` file with your preferred text editor:

```bash
# On Windows
notepad .env

# On Mac/Linux
nano .env
# or
code .env  # if you have VS Code
```

**Edit these values:**

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

# If using LOCAL MongoDB:
MONGODB_URI=mongodb://localhost:27017/codecollab

# If using MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/codecollab

# IMPORTANT: Change this to a random string for security
JWT_SECRET=your-very-secret-key-change-this-to-something-random

JWT_EXPIRES_IN=7d
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
ALLOWED_ORIGINS=http://localhost:3000
```

**Start the backend:**

```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
✅ Socket.IO server initialized
✅ Express app configured
🚀 CodeCollab Server Started
🌐 Server running on port: 5000
```

**Leave this terminal running** and open a new terminal for the frontend.

---

## 🎨 Step 4: Frontend Setup

In a **NEW terminal** window:

```bash
# Navigate to webdev folder (if not already there)
cd webdev

# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local
```

The default configuration should work, but check `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_WS_URL=http://localhost:5000
```

**Start the frontend:**

```bash
npm run dev
```

You should see:
```
▲ Next.js 14.0.4
- Local:        http://localhost:3000
```

---

## 🎉 Step 5: Test the Application

1. **Open your browser** and go to: [http://localhost:3000](http://localhost:3000)

2. **Create an account:**
   - Click "Get Started" or "Register"
   - Fill in your details
   - Choose a role (Interviewer or Candidate)
   - Click "Create Account"

3. **Create a session:**
   - You'll be redirected to the dashboard
   - Click "Create Session"
   - A new session will be created with a 6-character code (e.g., ABC123)

4. **Test collaboration** (open a new incognito window):
   - Go to [http://localhost:3000](http://localhost:3000)
   - Create another account (with different email and role)
   - Join the session using the 6-character code
   - Start coding and chatting in real-time!

---

## 🔍 Verification Checklist

After setup, verify everything works:

- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] MongoDB connected (check backend terminal)
- [ ] Can register a new user
- [ ] Can login
- [ ] Can create a session
- [ ] Can join a session
- [ ] Code editor loads (Monaco Editor)
- [ ] Code syncs in real-time
- [ ] Chat works
- [ ] Can change programming language

---

## 🐛 Troubleshooting

### Backend won't start

**Error: "MongoDB connection failed"**
```bash
# Make sure MongoDB is running
mongod

# Or check your MongoDB Atlas connection string in .env
```

**Error: "Port 5000 is already in use"**
```bash
# Change PORT in backend/.env to a different port (e.g., 5001)
# Also update NEXT_PUBLIC_API_URL in frontend/.env.local
```

### Frontend won't start

**Error: "Module not found"**
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

**Error: "Cannot connect to backend"**
```bash
# Make sure backend is running on port 5000
# Check NEXT_PUBLIC_API_URL in .env.local matches backend port
```

### Real-time sync not working

1. Check browser console for errors (F12 → Console tab)
2. Make sure both users are logged in
3. Verify Socket.IO connection (should see "Connected" in session room)
4. Check backend terminal for WebSocket connection logs

---

## 📚 Next Steps

Now that you have CodeCollab running:

1. **Explore the code:**
   - Backend: `backend/src/`
   - Frontend: `frontend/src/`

2. **Read the documentation:**
   - [Main README](../README.md)
   - [Backend README](../backend/README.md)
   - [Frontend README](../frontend/README.md)

3. **Try features:**
   - Create multiple sessions
   - Test different programming languages
   - Complete a session and submit feedback
   - View feedback statistics

4. **Customize:**
   - Update branding and colors
   - Add more programming languages
   - Extend functionality

---

## 🆘 Need Help?

If you encounter issues:

1. Check the logs in your terminal
2. Review the troubleshooting section above
3. Search for similar issues in the repository
4. Create a new issue with:
   - Your operating system
   - Node.js version (`node --version`)
   - Error messages
   - Steps to reproduce

---

## 🎯 Quick Commands Reference

### Backend
```bash
cd backend
npm run dev      # Development mode
npm run build    # Build TypeScript
npm start        # Production mode
npm run lint     # Run linter
```

### Frontend
```bash
cd frontend
npm run dev      # Development mode
npm run build    # Build for production
npm start        # Production mode
npm run lint     # Run linter
```

---

## 🔐 Security Note

**Before deploying to production:**

1. Change `JWT_SECRET` to a strong random string
2. Use a production MongoDB database
3. Set `NODE_ENV=production`
4. Update CORS `ALLOWED_ORIGINS`
5. Use HTTPS for both frontend and backend
6. Enable rate limiting
7. Review security best practices

---

**That's it! You're ready to start coding! 🚀**

Happy coding interviews! 💻✨
