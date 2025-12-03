import { useState } from 'react'
import './CodeExecutor.css'
import initSqlJs from 'sql.js'

let pyodideInstance = null
let sqlInstance = null
let sqlDb = null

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

  const initSQLDatabase = async () => {
    if (sqlDb) return sqlDb

    try {
      setLoading(true)
      onOutput('Loading SQLite database...')

      // Load sql.js WASM module
      if (!sqlInstance) {
        sqlInstance = await initSqlJs({
          locateFile: file => `https://sql.js.org/dist/${file}`
        })
      }

      // Create new database
      sqlDb = new sqlInstance.Database()

      // Create sample tables with data
      sqlDb.run(`
        CREATE TABLE users (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          age INTEGER,
          city TEXT,
          country TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE products (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          category TEXT,
          price DECIMAL(10, 2),
          stock INTEGER DEFAULT 0,
          description TEXT
        );

        CREATE TABLE orders (
          id INTEGER PRIMARY KEY,
          user_id INTEGER,
          product_id INTEGER,
          quantity INTEGER,
          total DECIMAL(10, 2),
          status TEXT DEFAULT 'pending',
          order_date TEXT DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id),
          FOREIGN KEY (product_id) REFERENCES products(id)
        );

        -- Insert sample users
        INSERT INTO users (id, name, email, age, city, country) VALUES
          (1, 'Alice Dubois', 'alice@example.com', 25, 'Paris', 'France'),
          (2, 'Bob Martin', 'bob@example.com', 32, 'Lyon', 'France'),
          (3, 'Charlie Bernard', 'charlie@example.com', 19, 'Marseille', 'France'),
          (4, 'Diana Petit', 'diana@example.com', 28, 'Toulouse', 'France'),
          (5, 'Eve Leroy', 'eve@example.com', 45, 'Nice', 'France'),
          (6, 'Frank Moreau', 'frank@example.com', 17, 'Nantes', 'France'),
          (7, 'Grace Simon', 'grace@example.com', 35, 'Strasbourg', 'France'),
          (8, 'Henry Laurent', 'henry@example.com', 22, 'Bordeaux', 'France');

        -- Insert sample products
        INSERT INTO products (id, name, category, price, stock, description) VALUES
          (1, 'Laptop Pro', 'Electronics', 1299.99, 15, 'High-performance laptop'),
          (2, 'Wireless Mouse', 'Electronics', 29.99, 50, 'Ergonomic wireless mouse'),
          (3, 'Desk Chair', 'Furniture', 249.99, 8, 'Comfortable office chair'),
          (4, 'Monitor 27"', 'Electronics', 399.99, 12, '4K display monitor'),
          (5, 'Keyboard Mechanical', 'Electronics', 149.99, 25, 'RGB mechanical keyboard'),
          (6, 'Desk Lamp', 'Furniture', 49.99, 30, 'LED desk lamp'),
          (7, 'Notebook Set', 'Stationery', 19.99, 100, 'Set of 3 notebooks'),
          (8, 'Webcam HD', 'Electronics', 89.99, 20, '1080p webcam');

        -- Insert sample orders
        INSERT INTO orders (id, user_id, product_id, quantity, total, status, order_date) VALUES
          (1, 1, 1, 1, 1299.99, 'completed', '2025-11-15'),
          (2, 2, 2, 2, 59.98, 'completed', '2025-11-20'),
          (3, 3, 7, 5, 99.95, 'pending', '2025-11-25'),
          (4, 4, 4, 1, 399.99, 'completed', '2025-11-28'),
          (5, 5, 3, 1, 249.99, 'shipped', '2025-12-01'),
          (6, 1, 5, 1, 149.99, 'completed', '2025-12-02'),
          (7, 7, 6, 2, 99.98, 'pending', '2025-12-02'),
          (8, 8, 8, 1, 89.99, 'shipped', '2025-12-03');
      `)

      onOutput('✓ SQLite database initialized with sample data!\n\nAvailable tables:\n• users (8 rows)\n• products (8 rows)\n• orders (8 rows)\n\nReady to execute your SQL queries!')
      return sqlDb
    } catch (error) {
      onOutput(`Failed to initialize SQL database: ${error.message}`)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const runSQL = async () => {
    try {
      setLoading(true)
      const trimmed = code.trim()
      
      if (!trimmed) {
        onOutput('⚠️  Empty SQL query. Please write a SQL statement.')
        setLoading(false)
        return
      }

      // Initialize database if not already done
      const db = await initSQLDatabase()

      // Execute the SQL query
      const results = []
      
      // Split by semicolon to handle multiple statements
      const statements = trimmed.split(';').filter(s => s.trim())
      
      for (const statement of statements) {
        const stmt = statement.trim()
        if (!stmt) continue

        try {
          const result = db.exec(stmt)
          
          if (result.length > 0) {
            // Query returned results (SELECT)
            const { columns, values } = result[0]
            
            if (values.length === 0) {
              results.push('Query executed successfully (no rows returned)')
            } else {
              // Format results as HTML table
              let output = `<div class="sql-result">
<div class="sql-result-header">📊 Query Results (${values.length} row${values.length > 1 ? 's' : ''})</div>
<div class="sql-table-wrapper">
<table class="sql-table">
<thead>
<tr>`
              
              // Header columns
              columns.forEach(col => {
                output += `<th>${col}</th>`
              })
              output += `</tr>
</thead>
<tbody>`
              
              // Rows (limit to first 100 for display)
              const displayRows = values.slice(0, 100)
              displayRows.forEach(row => {
                output += '<tr>'
                row.forEach(val => {
                  const cellValue = val === null ? '<span class="null-value">NULL</span>' : String(val)
                  output += `<td>${cellValue}</td>`
                })
                output += '</tr>\n'
              })
              
              output += `</tbody>
</table>
</div>`
              
              if (values.length > 100) {
                output += `<div class="sql-result-footer">... and ${values.length - 100} more rows</div>`
              }
              
              output += `</div>`
              
              results.push(output)
            }
          } else {
            // Non-SELECT query (INSERT, UPDATE, DELETE, etc.)
            const changes = db.getRowsModified()
            results.push(`✓ Query executed successfully. Rows affected: ${changes}`)
          }
        } catch (err) {
          results.push(`❌ SQL Error: ${err.message}`)
        }
      }
      
      onOutput(results.join('\n\n---\n\n'))
    } catch (error) {
      onOutput(`SQL Execution Error: ${error.message}`)
    } finally {
      setLoading(false)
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
