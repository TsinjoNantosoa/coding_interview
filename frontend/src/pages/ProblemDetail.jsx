import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Editor from '@monaco-editor/react';
import './ProblemDetail.css';

export default function ProblemDetail() {
  const { slug } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [activeTab, setActiveTab] = useState('description');
  
  useEffect(() => {
    fetchProblem();
  }, [slug]);
  
  useEffect(() => {
    if (problem && problem.starter_code && problem.starter_code[language]) {
      setCode(problem.starter_code[language]);
    }
  }, [problem, language]);
  
  const fetchProblem = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`/api/problems/${slug}`, { headers });
      
      if (!response.ok) {
        throw new Error('Problem not found');
      }
      
      const data = await response.json();
      setProblem(data);
      
      // Set initial code from starter_code
      if (data.starter_code && data.starter_code[language]) {
        setCode(data.starter_code[language]);
      }
      
      setError(null);
    } catch (err) {
      console.error('Error fetching problem:', err);
      setError('Failed to load problem');
    } finally {
      setLoading(false);
    }
  };
  
  const handleSubmit = async () => {
    if (!isAuthenticated) {
      alert('Please log in to submit solutions');
      navigate('/login');
      return;
    }
    
    setSubmitting(true);
    setSubmissionResult(null);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/problems/${slug}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ code, language })
      });
      
      if (!response.ok) {
        throw new Error('Submission failed');
      }
      
      const result = await response.json();
      setSubmissionResult(result);
      setActiveTab('result');
    } catch (err) {
      console.error('Error submitting solution:', err);
      alert('Failed to submit solution. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };
  
  const handleRun = () => {
    alert('Run functionality coming soon! For now, use Submit to test your code.');
  };
  
  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
        <p>Loading problem...</p>
      </div>
    );
  }
  
  if (error || !problem) {
    return (
      <div className="error-page">
        <h2>Problem Not Found</h2>
        <p>{error || 'The problem you are looking for does not exist.'}</p>
        <Link to="/problems" className="btn-back">← Back to Problems</Link>
      </div>
    );
  }
  
  return (
    <div className="problem-detail-page">
      {/* Header */}
      <div className="problem-header">
        <Link to="/problems" className="back-link">← Problems</Link>
        <h1>{problem.id}. {problem.title}</h1>
        <div className="problem-meta">
          <span className={`difficulty-badge difficulty-${problem.difficulty.toLowerCase()}`}>
            {problem.difficulty}
          </span>
          {problem.is_solved && (
            <span className="solved-badge">✓ Solved</span>
          )}
        </div>
      </div>
      
      {/* Split Layout */}
      <div className="problem-split-container">
        {/* Left Panel - Description */}
        <div className="problem-left-panel">
          <div className="panel-tabs">
            <button 
              className={`tab ${activeTab === 'description' ? 'active' : ''}`}
              onClick={() => setActiveTab('description')}
            >
              Description
            </button>
            <button 
              className={`tab ${activeTab === 'submissions' ? 'active' : ''}`}
              onClick={() => setActiveTab('submissions')}
            >
              Submissions
            </button>
            {submissionResult && (
              <button 
                className={`tab ${activeTab === 'result' ? 'active' : ''}`}
                onClick={() => setActiveTab('result')}
              >
                Result
              </button>
            )}
          </div>
          
          <div className="panel-content">
            {activeTab === 'description' && (
              <div className="description-content">
                <div className="problem-description" dangerouslySetInnerHTML={{ __html: problem.description.replace(/\n/g, '<br/>') }} />
                
                {problem.examples && problem.examples.length > 0 && (
                  <div className="examples-section">
                    <h3>Examples:</h3>
                    {problem.examples.map((example, idx) => (
                      <div key={idx} className="example-box">
                        <div className="example-label">Example {idx + 1}:</div>
                        <div className="example-input"><strong>Input:</strong> {example.input}</div>
                        <div className="example-output"><strong>Output:</strong> {example.output}</div>
                        {example.explanation && (
                          <div className="example-explanation"><strong>Explanation:</strong> {example.explanation}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                
                {problem.constraints && (
                  <div className="constraints-section">
                    <h3>Constraints:</h3>
                    <div className="constraints" dangerouslySetInnerHTML={{ __html: problem.constraints.replace(/\n/g, '<br/>') }} />
                  </div>
                )}
                
                {problem.tags && problem.tags.length > 0 && (
                  <div className="tags-section">
                    <h3>Tags:</h3>
                    <div className="tags">
                      {problem.tags.map((tag, idx) => (
                        <span key={idx} className="tag">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}
                
                {problem.companies && problem.companies.length > 0 && (
                  <div className="companies-section">
                    <h3>Companies:</h3>
                    <div className="companies">
                      {problem.companies.map((company, idx) => (
                        <span key={idx} className="company">{company}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'submissions' && (
              <div className="submissions-content">
                <h3>Your Submissions</h3>
                {!isAuthenticated ? (
                  <p><Link to="/login">Log in</Link> to view your submissions.</p>
                ) : (
                  <p>Submissions history coming soon!</p>
                )}
              </div>
            )}
            
            {activeTab === 'result' && submissionResult && (
              <div className="result-content">
                <div className={`result-status ${submissionResult.status.toLowerCase().replace(/\s/g, '-')}`}>
                  <h3>{submissionResult.status}</h3>
                </div>
                
                <div className="result-stats">
                  <div className="stat">
                    <span className="stat-label">Test Cases Passed:</span>
                    <span className="stat-value">
                      {submissionResult.test_cases_passed} / {submissionResult.test_cases_total}
                    </span>
                  </div>
                  {submissionResult.runtime_ms && (
                    <div className="stat">
                      <span className="stat-label">Runtime:</span>
                      <span className="stat-value">{submissionResult.runtime_ms} ms</span>
                    </div>
                  )}
                  {submissionResult.memory_kb && (
                    <div className="stat">
                      <span className="stat-label">Memory:</span>
                      <span className="stat-value">{(submissionResult.memory_kb / 1024).toFixed(2)} MB</span>
                    </div>
                  )}
                </div>
                
                {submissionResult.error_message && (
                  <div className="error-box">
                    <strong>Error:</strong> {submissionResult.error_message}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        {/* Right Panel - Code Editor */}
        <div className="problem-right-panel">
          <div className="editor-header">
            <select 
              value={language} 
              onChange={(e) => setLanguage(e.target.value)}
              className="language-select"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
            </select>
            
            <div className="editor-actions">
              <button onClick={handleRun} className="btn-run" disabled={submitting}>
                ▶ Run
              </button>
              <button 
                onClick={handleSubmit} 
                className="btn-submit"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : '✓ Submit'}
              </button>
            </div>
          </div>
          
          <div className="editor-container">
            <Editor
              height="100%"
              language={language}
              value={code}
              onChange={(value) => setCode(value || '')}
              theme="vs-dark"
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                automaticLayout: true
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
