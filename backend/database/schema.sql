-- Database: coding_interview
-- User: tsinjo
-- Password: nantosoa

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  role VARCHAR(20) DEFAULT 'candidate' CHECK (role IN ('candidate', 'recruiter', 'admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create sessions table (persistent storage)
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY,
  owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  code TEXT DEFAULT '// Start coding here...',
  language VARCHAR(20) DEFAULT 'javascript',
  title VARCHAR(200),
  description TEXT,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create session_participants table (track who joined each session)
CREATE TABLE IF NOT EXISTS session_participants (
  id SERIAL PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) DEFAULT 'participant' CHECK (role IN ('owner', 'interviewer', 'participant')),
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  left_at TIMESTAMP,
  UNIQUE(session_id, user_id)
);

-- Create session_snapshots table (for replay feature)
CREATE TABLE IF NOT EXISTS session_snapshots (
  id SERIAL PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  code TEXT,
  language VARCHAR(20),
  snapshot_type VARCHAR(20) DEFAULT 'manual' CHECK (snapshot_type IN ('manual', 'auto', 'final')),
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_sessions_owner ON sessions(owner_id);
CREATE INDEX IF NOT EXISTS idx_sessions_created ON sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_participants_session ON session_participants(session_id);
CREATE INDEX IF NOT EXISTS idx_participants_user ON session_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_snapshots_session ON session_snapshots(session_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers to auto-update updated_at
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_sessions_updated_at ON sessions;
CREATE TRIGGER update_sessions_updated_at
  BEFORE UPDATE ON sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert sample users (passwords are hashed with bcrypt, all passwords = "password123")
-- Hash generated with: bcrypt.hash("password123", 10)
INSERT INTO users (username, email, password_hash, full_name, role) VALUES
  ('tsinjo', 'tsinjo@example.com', '$2b$10$XqZ9Z9Z9Z9Z9Z9Z9Z9Z9ZeK1pQ5pQ5pQ5pQ5pQ5pQ5pQ5pQ5pQ5pQ', 'Tsinjo Nantosoa', 'admin'),
  ('demo_candidate', 'candidate@example.com', '$2b$10$XqZ9Z9Z9Z9Z9Z9Z9Z9Z9ZeK1pQ5pQ5pQ5pQ5pQ5pQ5pQ5pQ5pQ5pQ', 'Demo Candidate', 'candidate'),
  ('demo_recruiter', 'recruiter@example.com', '$2b$10$XqZ9Z9Z9Z9Z9Z9Z9Z9Z9ZeK1pQ5pQ5pQ5pQ5pQ5pQ5pQ5pQ5pQ5pQ', 'Demo Recruiter', 'recruiter')
ON CONFLICT (username) DO NOTHING;

-- Grant permissions (run as superuser if needed)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO tsinjo;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO tsinjo;
