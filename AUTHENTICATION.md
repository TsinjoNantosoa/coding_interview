# Authentication System Setup Guide

This guide covers setting up the user authentication system with PostgreSQL database.

## Prerequisites

- PostgreSQL 12+ installed and running
- Node.js 18+ and npm
- Backend dependencies installed (`npm install`)

## Quick Setup

### 1. Database Setup

The project uses PostgreSQL with these credentials (configured in `backend/.env`):
- **Host:** localhost
- **Port:** 5432
- **Database:** coding_interview
- **Username:** tsinjo
- **Password:** nantosoa

#### Option A: Automated Setup (Recommended)

Run the setup script from the backend directory:

```bash
cd backend
./setup-db.sh
```

This script will:
- Check if PostgreSQL is running
- Create the `coding_interview` database
- Apply the schema from `database/schema.sql`
- Create tables: `users`, `sessions`, `session_participants`, `session_snapshots`
- Insert demo user accounts

#### Option B: Manual Setup

1. **Start PostgreSQL service:**
   ```bash
   # Linux (systemd)
   sudo systemctl start postgresql
   
   # Linux (SysV)
   sudo service postgresql start
   
   # macOS
   brew services start postgresql
   ```

2. **Create the database:**
   ```bash
   psql -U tsinjo -h localhost -p 5432 -c "CREATE DATABASE coding_interview;"
   ```

3. **Apply the schema:**
   ```bash
   psql -U tsinjo -h localhost -p 5432 -d coding_interview -f database/schema.sql
   ```

4. **Verify setup:**
   ```bash
   psql -U tsinjo -h localhost -p 5432 -d coding_interview -c "\dt"
   ```

### 2. Environment Configuration

The `.env` file is already configured in `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=coding_interview
DB_USER=tsinjo
DB_PASSWORD=nantosoa
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d
PORT=5000
```

**Important:** Change `JWT_SECRET` in production! Generate a secure secret:
```bash
openssl rand -base64 32
```

### 3. Start the Servers

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Features

### Authentication System

- **User Registration:** Create new accounts with username, email, full name, and password
- **User Login:** Authenticate with username/email and password
- **JWT Tokens:** Secure token-based authentication with 7-day expiration
- **Protected Routes:** Dashboard and user-specific features require authentication
- **Guest Mode:** Users can create sessions without logging in
- **Hybrid System:** Seamlessly supports both authenticated and guest users

### User Roles

Three user roles are defined:
- **candidate:** Interview candidates (default for new signups)
- **recruiter:** Recruiters conducting interviews
- **admin:** Platform administrators

### Session Management

- **Authenticated Sessions:** Logged-in users can create sessions that are saved to their account
- **Guest Sessions:** Non-authenticated users can create temporary sessions
- **Session History:** Dashboard displays all sessions created by the user
- **Session Persistence:** All code changes are auto-saved to the database (debounced 5 seconds)
- **Real-time Collaboration:** Multiple users can edit the same session simultaneously

## Demo Accounts

Three demo accounts are pre-configured in the database:

| Username | Password | Role | Email |
|----------|----------|------|-------|
| tsinjo | password123 | admin | tsinjo@example.com |
| demo_candidate | password123 | candidate | candidate@example.com |
| demo_recruiter | password123 | recruiter | recruiter@example.com |

## API Endpoints

### Authentication Routes

- `POST /api/auth/signup` - Create new user account
  ```json
  {
    "username": "string",
    "email": "string",
    "password": "string",
    "fullName": "string"
  }
  ```

- `POST /api/auth/login` - Authenticate user
  ```json
  {
    "username": "string",
    "password": "string"
  }
  ```

- `GET /api/auth/me` - Get current user (requires JWT token)

- `POST /api/auth/logout` - Logout (client-side token removal)

### Session Routes

- `POST /api/sessions` - Create new session (optional auth)
- `GET /api/sessions/:sessionId` - Get session details
- `GET /api/users/sessions` - Get user's sessions (requires auth)
- `PATCH /api/sessions/:sessionId` - Update session

## Database Schema

### Tables

**users**
- Primary key: `id` (auto-increment)
- Unique: `username`, `email`
- Password stored as bcrypt hash
- Role: candidate | recruiter | admin
- Timestamps: `created_at`, `updated_at`

**sessions**
- Primary key: `id` (UUID)
- Foreign key: `owner_id` → `users.id` (nullable for guest sessions)
- Fields: `code`, `language`, `title`, `description`, `status`
- Timestamps: `created_at`, `updated_at`, `last_accessed_at`

**session_participants**
- Many-to-many relationship between users and sessions
- Tracks who has accessed which sessions

**session_snapshots**
- Code history for replay feature
- Stores snapshots with timestamps

## Security Features

- **Password Hashing:** bcrypt with 10 salt rounds
- **JWT Tokens:** Signed with secret key, 7-day expiration
- **Protected Routes:** Middleware validates tokens for authenticated endpoints
- **Optional Auth:** Hybrid middleware allows guest access while detecting authenticated users
- **SQL Injection Prevention:** Parameterized queries with pg library
- **CORS:** Configured for cross-origin requests

## Troubleshooting

### Database Connection Issues

**Problem:** Cannot connect to PostgreSQL

**Solutions:**
1. Check if PostgreSQL is running:
   ```bash
   pg_isready -h localhost -p 5432
   ```

2. Verify user credentials:
   ```bash
   psql -U tsinjo -h localhost -p 5432 -d coding_interview
   ```

3. Check PostgreSQL logs:
   ```bash
   sudo journalctl -u postgresql    # Linux systemd
   tail -f /usr/local/var/postgres/server.log    # macOS
   ```

### Authentication Errors

**Problem:** "Invalid token" or "Token expired"

**Solution:** Token expired after 7 days. Login again to get a new token.

**Problem:** "Database connection error"

**Solution:** Ensure PostgreSQL is running and `.env` credentials are correct.

### Setup Script Issues

**Problem:** `setup-db.sh` permission denied

**Solution:**
```bash
chmod +x backend/setup-db.sh
```

**Problem:** Database already exists

**Solution:** The script will prompt to drop and recreate. Or manually drop:
```bash
psql -U tsinjo -h localhost -p 5432 -c "DROP DATABASE coding_interview;"
```

## Testing

### Manual Testing

1. **Visit the home page:** http://localhost:5173
2. **Create a guest session:** Click "Create New Session" without logging in
3. **Sign up:** Click "Sign Up" and create a new account
4. **Login:** Use demo credentials or your new account
5. **Access dashboard:** View your session history
6. **Create authenticated session:** Sessions will be saved to your account

### Integration Tests

Run backend tests:
```bash
cd backend
npm test
```

## Development Notes

### Frontend Architecture

- **AuthContext:** React Context provides global authentication state
- **Protected Routes:** `ProtectedRoute` component guards authenticated pages
- **Token Storage:** JWT tokens stored in localStorage
- **Auto-verification:** Token verified on app load via `/api/auth/me`

### Backend Architecture

- **Hybrid Storage:** In-memory Map for active WebSocket sessions, PostgreSQL for persistence
- **Auto-save:** Code changes debounced (5 seconds) before saving to database
- **Optional Auth:** Middleware allows endpoints to work with or without authentication
- **Session Cleanup:** Inactive sessions removed from memory after 5 minutes

## Production Deployment

Before deploying to production:

1. **Change JWT_SECRET:** Generate a strong random secret
   ```bash
   openssl rand -base64 32
   ```

2. **Update database credentials:** Use production PostgreSQL instance

3. **Enable HTTPS:** All authentication traffic should be encrypted

4. **Set secure cookie flags:** If using cookies instead of localStorage

5. **Configure CORS:** Restrict origins to your production domain

6. **Environment variables:** Set via hosting platform (Render, Heroku, etc.)

## Next Steps

- [ ] Email verification for new accounts
- [ ] Password reset functionality
- [ ] OAuth integration (Google, GitHub)
- [ ] Two-factor authentication
- [ ] Session sharing permissions
- [ ] Team/organization accounts
- [ ] Admin dashboard
- [ ] Analytics and reporting
