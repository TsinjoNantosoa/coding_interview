import { useState, useEffect } from 'react'
import './CodeExecutor.css'

let pyodideInstance = null

function CodeExecutor({ code, language, onOutput }) {
  const [loading, setLoading] = useState(false)
  const [pyodideReady, setPyodideReady] = useState(false)

  useEffect(() => {
    // Load Pyodide for Python execution
    if (language === 'python' && !pyodideInstance) {
      setLoading(true)
      loadPyodide()
    }
  }, [language])

  const loadPyodide = async () => {
    try {
      const { loadPyodide } = await import('pyodide')
      pyodideInstance = await loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/'
      })
      setPyodideReady(true)
    } catch (error) {
      console.error('Failed to load Pyodide:', error)
      onOutput('Error: Failed to load Python runtime')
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
    if (!pyodideReady) {
      onOutput('Python runtime is loading... Please wait.')
      return
    }

    try {
      setLoading(true)
      
      // Capture stdout
      await pyodideInstance.runPythonAsync(`
import sys
from io import StringIO
sys.stdout = StringIO()
      `)

      // Run user code
      await pyodideInstance.runPythonAsync(code)

      // Get output
      const output = await pyodideInstance.runPythonAsync('sys.stdout.getvalue()')
      
      onOutput(output || 'Code executed successfully (no output)')
    } catch (error) {
      onOutput(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleRun = () => {
    if (language === 'javascript') {
      runJavaScript()
    } else if (language === 'python') {
      runPython()
    }
  }

  return (
    <div className="code-executor">
      <button 
        onClick={handleRun} 
        disabled={loading || (language === 'python' && !pyodideReady)}
        className="run-button"
      >
        {loading ? '⏳ Running...' : 
         (language === 'python' && !pyodideReady) ? '⏳ Loading Python...' : 
         '▶️ Run Code'}
      </button>
    </div>
  )
}

export default CodeExecutor
