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
      // Capture console.log output
      const logs = []
      const originalLog = console.log
      console.log = (...args) => {
        logs.push(args.map(arg => 
          typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
        ).join(' '))
      }

      // Execute code
      // eslint-disable-next-line no-eval
      const result = eval(code)
      
      // Restore console.log
      console.log = originalLog

      const output = logs.length > 0 ? logs.join('\n') : String(result)
      onOutput(output === 'undefined' ? 'Code executed successfully (no output)' : output)
    } catch (error) {
      onOutput(`Error: ${error.message}`)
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
      
      // Capture stdout
      await pyodide.runPythonAsync(`
import sys
from io import StringIO
sys.stdout = StringIO()
      `)

      // Run user code
      await pyodide.runPythonAsync(code)

      // Get output
      const output = await pyodide.runPythonAsync('sys.stdout.getvalue()')
      
      onOutput(output || 'Code executed successfully (no output)')
    } catch (error) {
      onOutput(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const runSQL = () => {
    try {
      onOutput(`SQL Editor - Syntax validation only\n\nYour SQL query:\n${code}\n\n✓ SQL syntax highlighting enabled\n\nNote: To execute SQL, connect to a database backend.`)
    } catch (error) {
      onOutput(`Error: ${error.message}`)
    }
  }

  const runJava = () => {
    (async () => {
      try {
        setLoading(true)
        onOutput('Compiling and running Java... (requires Docker on server)')

        const response = await fetch('/api/execute/java', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code })
        })

        const data = await response.json()
        if (!data) {
          onOutput('No response from execution service')
        } else if (!data.success) {
          if (data.compile) {
            onOutput(`Compilation error:\n${data.compile}`)
          } else {
            onOutput(`Execution error:\n${data.error || JSON.stringify(data)}`)
          }
        } else {
          onOutput(data.output || 'Program completed (no output)')
        }
      } catch (err) {
        onOutput(`Error: ${err.message}`)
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
