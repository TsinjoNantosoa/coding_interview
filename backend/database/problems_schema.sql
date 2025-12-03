-- Extension du schéma pour ajouter les fonctionnalités de type LeetCode
-- Database: coding_interview

-- Table des problèmes de programmation
CREATE TABLE IF NOT EXISTS problems (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(255) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  category VARCHAR(100),
  
  -- Exemples d'entrée/sortie (format JSON)
  examples JSONB DEFAULT '[]'::jsonb,
  
  -- Contraintes du problème
  constraints TEXT,
  
  -- Test cases (format JSON: [{input: ..., expected_output: ...}])
  test_cases JSONB DEFAULT '[]'::jsonb,
  
  -- Code de départ pour chaque langage (format JSON)
  starter_code JSONB DEFAULT '{}'::jsonb,
  
  -- Solution officielle (optionnelle)
  solution TEXT,
  solution_explanation TEXT,
  
  -- Statistiques
  acceptance_rate DECIMAL(5,2) DEFAULT 0.0,
  total_submissions INTEGER DEFAULT 0,
  total_accepted INTEGER DEFAULT 0,
  
  -- Métadonnées
  tags TEXT[] DEFAULT '{}',
  companies TEXT[] DEFAULT '{}',
  hints TEXT[] DEFAULT '{}',
  
  is_premium BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_problems_difficulty ON problems(difficulty);
CREATE INDEX IF NOT EXISTS idx_problems_category ON problems(category);
CREATE INDEX IF NOT EXISTS idx_problems_slug ON problems(slug);
CREATE INDEX IF NOT EXISTS idx_problems_is_active ON problems(is_active);

-- Table des catégories de problèmes
CREATE TABLE IF NOT EXISTS problem_categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  icon VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table de liaison problèmes-catégories (many-to-many)
CREATE TABLE IF NOT EXISTS problem_category_relations (
  problem_id INTEGER REFERENCES problems(id) ON DELETE CASCADE,
  category_id INTEGER REFERENCES problem_categories(id) ON DELETE CASCADE,
  PRIMARY KEY (problem_id, category_id)
);

-- Table des soumissions utilisateur
CREATE TABLE IF NOT EXISTS user_submissions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  problem_id INTEGER REFERENCES problems(id) ON DELETE CASCADE,
  
  code TEXT NOT NULL,
  language VARCHAR(50) NOT NULL,
  
  -- Résultat de la soumission
  status VARCHAR(50) NOT NULL, -- 'Accepted', 'Wrong Answer', 'Runtime Error', 'Time Limit Exceeded', 'Compilation Error'
  
  -- Détails de l'exécution
  runtime_ms INTEGER,
  memory_kb INTEGER,
  
  -- Test cases passés
  test_cases_passed INTEGER DEFAULT 0,
  test_cases_total INTEGER DEFAULT 0,
  test_results JSONB DEFAULT '[]'::jsonb,
  
  error_message TEXT,
  
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT check_status CHECK (status IN ('Accepted', 'Wrong Answer', 'Runtime Error', 'Time Limit Exceeded', 'Compilation Error', 'Memory Limit Exceeded'))
);

-- Index pour les soumissions
CREATE INDEX IF NOT EXISTS idx_submissions_user ON user_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_problem ON user_submissions(problem_id);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON user_submissions(status);
CREATE INDEX IF NOT EXISTS idx_submissions_submitted_at ON user_submissions(submitted_at DESC);

-- Table des problèmes résolus par l'utilisateur (pour tracking rapide)
CREATE TABLE IF NOT EXISTS user_solved_problems (
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  problem_id INTEGER REFERENCES problems(id) ON DELETE CASCADE,
  
  first_solved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_solved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  attempts INTEGER DEFAULT 1,
  best_runtime_ms INTEGER,
  
  PRIMARY KEY (user_id, problem_id)
);

-- Table pour le tracking des progrès quotidiens (streak)
CREATE TABLE IF NOT EXISTS user_daily_progress (
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  
  problems_solved INTEGER DEFAULT 0,
  submissions_made INTEGER DEFAULT 0,
  
  PRIMARY KEY (user_id, date)
);

-- Vue pour obtenir les statistiques utilisateur
CREATE OR REPLACE VIEW user_problem_stats AS
SELECT 
  u.id as user_id,
  u.username,
  COUNT(DISTINCT usp.problem_id) as total_solved,
  COUNT(DISTINCT CASE WHEN p.difficulty = 'Easy' THEN usp.problem_id END) as easy_solved,
  COUNT(DISTINCT CASE WHEN p.difficulty = 'Medium' THEN usp.problem_id END) as medium_solved,
  COUNT(DISTINCT CASE WHEN p.difficulty = 'Hard' THEN usp.problem_id END) as hard_solved,
  COUNT(DISTINCT us.id) as total_submissions,
  COUNT(DISTINCT CASE WHEN us.status = 'Accepted' THEN us.id END) as accepted_submissions
FROM users u
LEFT JOIN user_solved_problems usp ON u.id = usp.user_id
LEFT JOIN problems p ON usp.problem_id = p.id
LEFT JOIN user_submissions us ON u.id = us.user_id
GROUP BY u.id, u.username;

-- Fonction pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_problems_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour problems
DROP TRIGGER IF EXISTS update_problems_updated_at ON problems;
CREATE TRIGGER update_problems_updated_at
  BEFORE UPDATE ON problems
  FOR EACH ROW
  EXECUTE FUNCTION update_problems_updated_at();

-- Fonction pour mettre à jour les statistiques de problème après soumission
CREATE OR REPLACE FUNCTION update_problem_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'Accepted' THEN
    UPDATE problems 
    SET 
      total_submissions = total_submissions + 1,
      total_accepted = total_accepted + 1,
      acceptance_rate = ROUND((total_accepted + 1.0) / (total_submissions + 1.0) * 100, 2)
    WHERE id = NEW.problem_id;
    
    -- Ajouter à user_solved_problems si c'est la première fois résolu
    INSERT INTO user_solved_problems (user_id, problem_id, first_solved_at, last_solved_at, attempts, best_runtime_ms)
    VALUES (NEW.user_id, NEW.problem_id, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 1, NEW.runtime_ms)
    ON CONFLICT (user_id, problem_id) 
    DO UPDATE SET 
      last_solved_at = CURRENT_TIMESTAMP,
      attempts = user_solved_problems.attempts + 1,
      best_runtime_ms = LEAST(user_solved_problems.best_runtime_ms, NEW.runtime_ms);
    
    -- Mettre à jour le progrès quotidien
    INSERT INTO user_daily_progress (user_id, date, problems_solved, submissions_made)
    VALUES (NEW.user_id, CURRENT_DATE, 1, 1)
    ON CONFLICT (user_id, date)
    DO UPDATE SET
      problems_solved = user_daily_progress.problems_solved + 1,
      submissions_made = user_daily_progress.submissions_made + 1;
  ELSE
    UPDATE problems 
    SET 
      total_submissions = total_submissions + 1,
      acceptance_rate = ROUND((total_accepted * 1.0) / (total_submissions + 1.0) * 100, 2)
    WHERE id = NEW.problem_id;
    
    -- Mettre à jour seulement submissions_made pour le progrès quotidien
    INSERT INTO user_daily_progress (user_id, date, problems_solved, submissions_made)
    VALUES (NEW.user_id, CURRENT_DATE, 0, 1)
    ON CONFLICT (user_id, date)
    DO UPDATE SET
      submissions_made = user_daily_progress.submissions_made + 1;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mettre à jour les stats après soumission
DROP TRIGGER IF EXISTS update_problem_stats_trigger ON user_submissions;
CREATE TRIGGER update_problem_stats_trigger
  AFTER INSERT ON user_submissions
  FOR EACH ROW
  EXECUTE FUNCTION update_problem_stats();

-- Insertion des catégories par défaut
INSERT INTO problem_categories (name, description, icon) VALUES
  ('Array', 'Problems involving array manipulation and traversal', '📊'),
  ('String', 'String manipulation and pattern matching', '📝'),
  ('Hash Table', 'Problems using hash maps and sets', '🗂️'),
  ('Dynamic Programming', 'Optimization problems using DP', '🧮'),
  ('Math', 'Mathematical and number theory problems', '🔢'),
  ('Sorting', 'Sorting and searching algorithms', '🔀'),
  ('Greedy', 'Greedy algorithm problems', '💰'),
  ('Binary Search', 'Binary search variations', '🔍'),
  ('Tree', 'Binary tree and tree traversal', '🌳'),
  ('Graph', 'Graph traversal and algorithms', '🕸️'),
  ('Backtracking', 'Backtracking and recursion', '↩️'),
  ('Stack', 'Stack-based problems', '📚'),
  ('Queue', 'Queue and deque problems', '🎫'),
  ('Linked List', 'Linked list manipulation', '🔗'),
  ('Two Pointers', 'Two pointer technique', '👉👈')
ON CONFLICT (name) DO NOTHING;
