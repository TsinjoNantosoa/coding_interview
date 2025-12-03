import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Problems.css';

export default function Problems() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filtres
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  // Catégories disponibles
  const categories = ['all', 'Array', 'String', 'Hash Table', 'Dynamic Programming', 'Math', 'Stack', 'Linked List'];

  useEffect(() => {
    fetchProblems();
  }, [difficultyFilter, statusFilter, searchQuery, categoryFilter]);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams();
      if (difficultyFilter !== 'all') params.append('difficulty', difficultyFilter);
      if (categoryFilter !== 'all') params.append('category', categoryFilter);
      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter === 'solved') params.append('solved', 'true');
      if (statusFilter === 'todo') params.append('solved', 'false');
      
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/problems?${params.toString()}`, { headers });
      
      if (!response.ok) {
        throw new Error('Failed to fetch problems');
      }
      
      const data = await response.json();
      setProblems(data.problems || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching problems:', err);
      setError('Failed to load problems');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyClass = (difficulty) => {
    return `difficulty-${difficulty.toLowerCase()}`;
  };

  const handleProblemClick = (slug) => {
    navigate(`/problem/${slug}`);
  };

  return (
    <div className="problems-page">
      <div className="problems-container">
        <header className="problems-header">
          <h1>Problems</h1>
          <p className="subtitle">Practice coding problems to improve your skills</p>
        </header>

        {/* Filtres */}
        <div className="problems-filters">
          <div className="filter-group">
            <label>Difficulty:</label>
            <select 
              value={difficultyFilter} 
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          {isAuthenticated && (
            <div className="filter-group">
              <label>Status:</label>
              <select 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)}
                className="filter-select"
              >
                <option value="all">All</option>
                <option value="solved">Solved</option>
                <option value="todo">To Do</option>
              </select>
            </div>
          )}

          <div className="filter-group">
            <label>Category:</label>
            <select 
              value={categoryFilter} 
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="filter-select"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat === 'all' ? 'All' : cat}</option>
              ))}
            </select>
          </div>

          <div className="filter-group search-group">
            <input
              type="text"
              placeholder="Search problems..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        {/* Tableau des problèmes */}
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading problems...</p>
          </div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : problems.length === 0 ? (
          <div className="no-problems">
            <p>No problems found matching your criteria.</p>
          </div>
        ) : (
          <div className="problems-table-container">
            <table className="problems-table">
              <thead>
                <tr>
                  <th className="col-status">Status</th>
                  <th className="col-title">Title</th>
                  <th className="col-acceptance">Acceptance</th>
                  <th className="col-difficulty">Difficulty</th>
                  <th className="col-category">Category</th>
                </tr>
              </thead>
              <tbody>
                {problems.map((problem) => (
                  <tr 
                    key={problem.id} 
                    className="problem-row"
                    onClick={() => handleProblemClick(problem.slug)}
                  >
                    <td className="col-status">
                      {isAuthenticated && problem.is_solved ? (
                        <span className="status-icon solved" title="Solved">✓</span>
                      ) : isAuthenticated && problem.last_submission_status ? (
                        <span className="status-icon attempted" title="Attempted">○</span>
                      ) : (
                        <span className="status-icon todo" title="To Do"></span>
                      )}
                    </td>
                    <td className="col-title">
                      <div className="problem-title-container">
                        <span className="problem-number">{problem.id}.</span>
                        <Link to={`/problem/${problem.slug}`} className="problem-title">
                          {problem.title}
                        </Link>
                        {problem.is_premium && (
                          <span className="premium-badge">Premium</span>
                        )}
                      </div>
                    </td>
                    <td className="col-acceptance">
                      <span className={`acceptance ${problem.acceptance_rate > 50 ? 'high' : problem.acceptance_rate > 30 ? 'medium' : 'low'}`}>
                        {problem.acceptance_rate.toFixed(1)}%
                      </span>
                    </td>
                    <td className="col-difficulty">
                      <span className={`difficulty-badge ${getDifficultyClass(problem.difficulty)}`}>
                        {problem.difficulty}
                      </span>
                    </td>
                    <td className="col-category">
                      <span className="category-tag">{problem.category}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isAuthenticated && (
          <div className="login-prompt">
            <p>
              <Link to="/login">Sign in</Link> to track your progress and save your solutions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
