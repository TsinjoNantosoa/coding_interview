import express from 'express';
import pool from '../db.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// GET /api/problems - Liste tous les problèmes avec filtres optionnels
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { difficulty, category, search, solved, limit = 50, offset = 0 } = req.query;
    
    let query = `
      SELECT 
        p.*,
        ${req.user ? `
          CASE WHEN usp.problem_id IS NOT NULL THEN true ELSE false END as is_solved,
          us.status as last_submission_status
        ` : `
          false as is_solved,
          NULL as last_submission_status
        `}
      FROM problems p
      ${req.user ? `
        LEFT JOIN user_solved_problems usp ON p.id = usp.problem_id AND usp.user_id = $${req.user ? '1' : '999'}
        LEFT JOIN LATERAL (
          SELECT status FROM user_submissions 
          WHERE user_id = $${req.user ? '1' : '999'} AND problem_id = p.id 
          ORDER BY submitted_at DESC LIMIT 1
        ) us ON true
      ` : ''}
      WHERE p.is_active = true
    `;
    
    const params = [];
    let paramIndex = req.user ? 2 : 1;
    
    if (req.user) {
      params.push(req.user.id);
    }
    
    if (difficulty) {
      query += ` AND p.difficulty = $${paramIndex++}`;
      params.push(difficulty);
    }
    
    if (category) {
      query += ` AND p.category = $${paramIndex++}`;
      params.push(category);
    }
    
    if (search) {
      query += ` AND (p.title ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    
    if (solved !== undefined && req.user) {
      if (solved === 'true') {
        query += ` AND usp.problem_id IS NOT NULL`;
      } else if (solved === 'false') {
        query += ` AND usp.problem_id IS NULL`;
      }
    }
    
    query += ` ORDER BY p.id ASC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), parseInt(offset));
    
    const result = await pool.query(query, params);
    
    // Compter le total pour la pagination
    let countQuery = `SELECT COUNT(*) FROM problems p WHERE p.is_active = true`;
    const countParams = [];
    let countIndex = 1;
    
    if (difficulty) {
      countQuery += ` AND p.difficulty = $${countIndex++}`;
      countParams.push(difficulty);
    }
    if (category) {
      countQuery += ` AND p.category = $${countIndex++}`;
      countParams.push(category);
    }
    if (search) {
      countQuery += ` AND (p.title ILIKE $${countIndex} OR p.description ILIKE $${countIndex})`;
      countParams.push(`%${search}%`);
      countIndex++;
    }
    
    const countResult = await pool.query(countQuery, countParams);
    
    res.json({
      problems: result.rows,
      total: parseInt(countResult.rows[0].count),
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching problems:', error);
    res.status(500).json({ error: 'Failed to fetch problems' });
  }
});

// GET /api/problems/:slug - Détails d'un problème spécifique
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    const { slug } = req.params;
    
    const query = `
      SELECT 
        p.*,
        ${req.user ? `
          CASE WHEN usp.problem_id IS NOT NULL THEN true ELSE false END as is_solved,
          usp.attempts,
          usp.best_runtime_ms,
          usp.first_solved_at,
          usp.last_solved_at
        ` : `
          false as is_solved,
          NULL as attempts,
          NULL as best_runtime_ms,
          NULL as first_solved_at,
          NULL as last_solved_at
        `}
      FROM problems p
      ${req.user ? `
        LEFT JOIN user_solved_problems usp ON p.id = usp.problem_id AND usp.user_id = $2
      ` : ''}
      WHERE p.slug = $1 AND p.is_active = true
    `;
    
    const params = req.user ? [slug, req.user.id] : [slug];
    const result = await pool.query(query, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Problem not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching problem:', error);
    res.status(500).json({ error: 'Failed to fetch problem' });
  }
});

// POST /api/problems/:slug/submit - Soumettre une solution
router.post('/:slug/submit', authenticateToken, async (req, res) => {
  try {
    const { slug } = req.params;
    const { code, language } = req.body;
    
    if (!code || !language) {
      return res.status(400).json({ error: 'Code and language are required' });
    }
    
    // Récupérer le problème
    const problemResult = await pool.query(
      'SELECT id, test_cases FROM problems WHERE slug = $1 AND is_active = true',
      [slug]
    );
    
    if (problemResult.rows.length === 0) {
      return res.status(404).json({ error: 'Problem not found' });
    }
    
    const problem = problemResult.rows[0];
    const testCases = problem.test_cases;
    
    // TODO: Implémenter l'exécution réelle des test cases
    // Pour l'instant, simulation basique
    const testResults = [];
    let passedTests = 0;
    let status = 'Accepted';
    let errorMessage = null;
    
    // Simulation d'exécution (à remplacer par une vraie exécution)
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      // Ici on simulerait l'exécution du code avec testCase.input
      // et comparerait avec testCase.expected_output
      
      const passed = Math.random() > 0.3; // Simulation
      if (passed) passedTests++;
      
      testResults.push({
        test_case_index: i,
        passed,
        input: testCase.input,
        expected_output: testCase.expected_output,
        actual_output: passed ? testCase.expected_output : null,
        error: passed ? null : 'Wrong Answer'
      });
      
      if (!passed && status === 'Accepted') {
        status = 'Wrong Answer';
        errorMessage = `Test case ${i + 1} failed`;
      }
    }
    
    // Générer un runtime simulé
    const runtimeMs = Math.floor(Math.random() * 200) + 10;
    const memoryKb = Math.floor(Math.random() * 10000) + 5000;
    
    // Enregistrer la soumission
    const submissionResult = await pool.query(
      `INSERT INTO user_submissions 
       (user_id, problem_id, code, language, status, runtime_ms, memory_kb, test_cases_passed, test_cases_total, test_results, error_message)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, submitted_at`,
      [
        req.user.id,
        problem.id,
        code,
        language,
        status,
        runtimeMs,
        memoryKb,
        passedTests,
        testCases.length,
        JSON.stringify(testResults),
        errorMessage
      ]
    );
    
    res.json({
      submission_id: submissionResult.rows[0].id,
      status,
      runtime_ms: runtimeMs,
      memory_kb: memoryKb,
      test_cases_passed: passedTests,
      test_cases_total: testCases.length,
      test_results: testResults,
      error_message: errorMessage,
      submitted_at: submissionResult.rows[0].submitted_at
    });
    
  } catch (error) {
    console.error('Error submitting solution:', error);
    res.status(500).json({ error: 'Failed to submit solution' });
  }
});

// GET /api/problems/:slug/submissions - Historique des soumissions pour un problème
router.get('/:slug/submissions', authenticateToken, async (req, res) => {
  try {
    const { slug } = req.params;
    const { limit = 20 } = req.query;
    
    const result = await pool.query(
      `SELECT 
        us.id,
        us.language,
        us.status,
        us.runtime_ms,
        us.memory_kb,
        us.test_cases_passed,
        us.test_cases_total,
        us.submitted_at
       FROM user_submissions us
       JOIN problems p ON us.problem_id = p.id
       WHERE p.slug = $1 AND us.user_id = $2
       ORDER BY us.submitted_at DESC
       LIMIT $3`,
      [slug, req.user.id, parseInt(limit)]
    );
    
    res.json({ submissions: result.rows });
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

// GET /api/submissions/:id - Détails d'une soumission spécifique
router.get('/submissions/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      `SELECT 
        us.*,
        p.title as problem_title,
        p.slug as problem_slug
       FROM user_submissions us
       JOIN problems p ON us.problem_id = p.id
       WHERE us.id = $1 AND us.user_id = $2`,
      [id, req.user.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Submission not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching submission:', error);
    res.status(500).json({ error: 'Failed to fetch submission' });
  }
});

// GET /api/user/stats - Statistiques de l'utilisateur
router.get('/user/stats', authenticateToken, async (req, res) => {
  try {
    const statsResult = await pool.query(
      `SELECT * FROM user_problem_stats WHERE user_id = $1`,
      [req.user.id]
    );
    
    // Calculer le streak (jours consécutifs)
    const streakResult = await pool.query(
      `WITH RECURSIVE date_series AS (
        SELECT CURRENT_DATE as date, 0 as days_ago
        UNION ALL
        SELECT date - INTERVAL '1 day', days_ago + 1
        FROM date_series
        WHERE days_ago < 365
      )
      SELECT COUNT(*) as current_streak
      FROM date_series ds
      WHERE EXISTS (
        SELECT 1 FROM user_daily_progress udp
        WHERE udp.user_id = $1 
        AND udp.date = ds.date 
        AND udp.problems_solved > 0
      )
      AND NOT EXISTS (
        SELECT 1 FROM date_series ds2
        WHERE ds2.days_ago < ds.days_ago
        AND NOT EXISTS (
          SELECT 1 FROM user_daily_progress udp2
          WHERE udp2.user_id = $1
          AND udp2.date = ds2.date
          AND udp2.problems_solved > 0
        )
      )`,
      [req.user.id]
    );
    
    // Récents progrès (30 derniers jours)
    const progressResult = await pool.query(
      `SELECT date, problems_solved, submissions_made
       FROM user_daily_progress
       WHERE user_id = $1
       ORDER BY date DESC
       LIMIT 30`,
      [req.user.id]
    );
    
    res.json({
      stats: statsResult.rows[0] || {
        total_solved: 0,
        easy_solved: 0,
        medium_solved: 0,
        hard_solved: 0,
        total_submissions: 0,
        accepted_submissions: 0
      },
      current_streak: parseInt(streakResult.rows[0]?.current_streak || 0),
      recent_progress: progressResult.rows
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ error: 'Failed to fetch user stats' });
  }
});

// GET /api/leaderboard - Tableau des leaders
router.get('/leaderboard', async (req, res) => {
  try {
    const { limit = 100 } = req.query;
    
    const result = await pool.query(
      `SELECT 
        u.username,
        u.full_name,
        ups.total_solved,
        ups.easy_solved,
        ups.medium_solved,
        ups.hard_solved,
        ups.total_submissions,
        ups.accepted_submissions,
        ROUND((ups.accepted_submissions::decimal / NULLIF(ups.total_submissions, 0) * 100), 2) as acceptance_rate
       FROM user_problem_stats ups
       JOIN users u ON ups.user_id = u.id
       ORDER BY ups.total_solved DESC, ups.accepted_submissions DESC
       LIMIT $1`,
      [parseInt(limit)]
    );
    
    res.json({ leaderboard: result.rows });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

export default router;
