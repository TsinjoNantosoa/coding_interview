import { useState } from 'react'
import './CodeExecutor.css'

let pyodideInstance = null

function CodeExecutor({ code, language, onOutput }) {
  const [loading, setLoading] = useState(false)
  const [pyodideReady, setPyodideReady] = useState(false)

  const loadPyodide = async () => {
    if (pyodideInstance) {
      return pyodideInstance
    }
    
    try {
      setLoading(true)
      // Load Pyodide from CDN
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js'
      
      await new Promise((resolve, reject) => {
        script.onload = resolve
        script.onerror = reject
        document.head.appendChild(script)
      })
      
      pyodideInstance = await window.loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/'
      })
      
      setPyodideReady(true)
      return pyodideInstance
    } catch (error) {
      console.error('Failed to load Pyodide:', error)
      onOutput('Error: Failed to load Python runtime')
      throw error
    } finally {
      setLoading(false)
    }
  }

  const runJavaScript = () => {
    try {
      // Capture console.log and console.error output
      const logs = []
      const originalLog = console.log
      const originalError = console.error
      const originalWarn = console.warn
      
      console.log = (...args) => {
        logs.push(args.map(arg => 
          typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
        ).join(' '))
      }
      console.error = (...args) => {
        logs.push('ERROR: ' + args.map(arg => 
          typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
        ).join(' '))
      }
      console.warn = (...args) => {
        logs.push('WARN: ' + args.map(arg => 
          typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
        ).join(' '))
      }

      // Execute code
      // eslint-disable-next-line no-eval
      const result = eval(code)
      
      // Restore console methods
      console.log = originalLog
      console.error = originalError
      console.warn = originalWarn

      const output = logs.length > 0 ? logs.join('\n') : String(result)
      onOutput(output === 'undefined' ? 'Code executed successfully (no output)' : output)
    } catch (error) {
      onOutput(`JavaScript Error: ${error.name}: ${error.message}\n${error.stack || ''}`)
    }
  }

  const runPython = async () => {
    try {
      setLoading(true)
      onOutput('Loading Python environment...')
      
      // Load Pyodide if not loaded
      const pyodide = await loadPyodide()
      
      // Load common data science packages
      if (!pyodide._packagesLoaded) {
        onOutput('Installing numpy, pandas, matplotlib...')
        await pyodide.loadPackage(['numpy', 'pandas', 'matplotlib'])
        pyodide._packagesLoaded = true
      }
      
      // Check if code uses input() - Pyodide doesn't support stdin in browser
      if (code.includes('input(')) {
        onOutput('⚠️  Warning: input() is not supported in browser Python.\n\nPyodide runs in the browser and cannot read from stdin.\nTo test code with input(), replace input() calls with hardcoded values:\n\nExample:\n  # nom = input("Quel est ton nom ? ")\n  nom = "Alice"  # hardcoded for testing\n  print("Bonjour", nom, "!")')
        setLoading(false)
        return
      }
      
      // Capture stdout and stderr
      await pyodide.runPythonAsync(`
import sys
from io import StringIO
sys.stdout = StringIO()
sys.stderr = StringIO()
      `)

      // Run user code
      await pyodide.runPythonAsync(code)

      // Get output and errors
      const stdout = await pyodide.runPythonAsync('sys.stdout.getvalue()')
      const stderr = await pyodide.runPythonAsync('sys.stderr.getvalue()')
      
      const output = (stdout + (stderr ? '\nErrors:\n' + stderr : '')).trim()
      onOutput(output || 'Code executed successfully (no output)')
    } catch (error) {
      // Extract Python traceback if available
      const errorMsg = error.message || String(error)
      onOutput(`Python Error:\n${errorMsg}`)
    } finally {
      setLoading(false)
    }
  }

  const runSQL = () => {
    try {
      // Basic SQL syntax validation
      const trimmed = code.trim()
      if (!trimmed) {
        onOutput('⚠️  Empty SQL query. Please write a SQL statement.')
        return
      }
      
      // Check for common SQL keywords
      const sqlKeywords = /^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|WITH|SHOW|DESCRIBE)/i
      if (!sqlKeywords.test(trimmed)) {
        onOutput('⚠️  SQL syntax check: Query should start with a valid SQL keyword (SELECT, INSERT, UPDATE, etc.)')
        return
      }
      
      onOutput(`✓ SQL Syntax Check Passed\n\nYour SQL query:\n${code}\n\n📝 Note: This is a syntax-only editor.\nTo execute SQL queries, you need to:\n- Connect to a database (PostgreSQL, MySQL, SQLite, etc.)\n- Or use an online SQL sandbox\n- Or run queries via a backend API endpoint\n\nFor testing, consider using:\n• SQLite in the browser (sql.js library)\n• Mock data with in-memory tables`)
    } catch (error) {
      onOutput(`SQL Error: ${error.message}`)
    }
  }

  const runJava = () => {
    (async () => {
      try {
        setLoading(true)
        
        // Basic validation: check if code contains public class Main
        if (!/class\s+Main\s*{/.test(code)) {
          onOutput('⚠️  Java code must contain:\n  public class Main {\n    public static void main(String[] args) {\n      // your code\n    }\n  }\n\nThe class must be named "Main" for the runner to compile it.')
          setLoading(false)
          return
        }
        
        onOutput('Compiling and running Java... (requires Docker on server)')

        const response = await fetch('/api/execute/java', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code })
        })

        if (!response.ok) {
          const text = await response.text()
          // Check if response is HTML (common error page)
          if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
            onOutput(`Server Error (${response.status}):\nThe server returned an HTML error page instead of JSON.\nThis usually means the request payload was invalid or the server encountered an error.\n\nPlease check:\n- Your code syntax\n- Server logs for details`)
            setLoading(false)
            return
          }
          onOutput(`HTTP Error ${response.status}: ${text}`)
          setLoading(false)
          return
        }

        const data = await response.json()
        if (!data) {
          onOutput('No response from execution service')
        } else if (!data.success) {
          if (data.compile) {
            onOutput(`❌ Compilation Error:\n${data.compile}`)
          } else {
            onOutput(`❌ Execution Error:\n${data.error || JSON.stringify(data)}`)
          }
        } else {
          onOutput(`✓ Execution successful:\n\n${data.output || '(no output)'}`)
        }
      } catch (err) {
        onOutput(`Java Runner Error: ${err.message}\n\nPossible causes:\n- Backend server is not running\n- Network error\n- Docker not available on server`)
      } finally {
        setLoading(false)
      }
    })()
  }

  const handleRun = () => {
    if (language === 'javascript') {
      runJavaScript()
    } else if (language === 'python') {
      runPython()
    } else if (language === 'sql') {
      runSQL()
    } else if (language === 'java') {
      runJava()
    }
  }

  return (
    <div className="code-executor">
      <button 
        onClick={handleRun} 
        disabled={loading}
        className="run-button"
      >
        {loading ? '⏳ Running...' : '▶️ Run Code'}
      </button>
    </div>
  )
}

export default CodeExecutor
