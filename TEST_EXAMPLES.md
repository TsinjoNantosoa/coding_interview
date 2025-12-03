# Test Examples for Each Language

## Python ✓

### Example 1: Basic Print (Works)
```python
print("Hello World!")
x = 10
y = 20
print("Sum:", x + y)
```

### Example 2: Using Data Libraries (Works)
```python
import numpy as np
import pandas as pd

# Create array
arr = np.array([1, 2, 3, 4, 5])
print("Array:", arr)
print("Mean:", np.mean(arr))

# Create DataFrame
df = pd.DataFrame({'A': [1, 2, 3], 'B': [4, 5, 6]})
print("\nDataFrame:")
print(df)
```

### Example 3: Input NOT Supported (Shows Warning)
```python
# This will show a warning message
nom = input("Quel est ton nom ? ")
print("Bonjour", nom, "!")
```

**Fix for input():** Use hardcoded values instead:
```python
# nom = input("Quel est ton nom ? ")  # Not supported
nom = "Alice"  # Use hardcoded value
print("Bonjour", nom, "!")
```

---

## JavaScript ✓

### Example 1: Basic Console (Works)
```javascript
console.log("Hello World!");
const x = 10;
const y = 20;
console.log("Sum:", x + y);
```

### Example 2: Error Handling (Works)
```javascript
try {
  const result = 10 / 0;
  console.log("Result:", result);
  throw new Error("Custom error");
} catch (error) {
  console.error("Caught:", error.message);
}
```

### Example 3: Arrays and Objects (Works)
```javascript
const arr = [1, 2, 3, 4, 5];
console.log("Array:", arr);
console.log("Sum:", arr.reduce((a, b) => a + b, 0));

const obj = { name: "Alice", age: 30 };
console.log("Object:", obj);
```

---

## SQL ✓ (NOW EXECUTES REAL QUERIES!)

### Example 1: SELECT (Executes on in-browser SQLite)
```sql
SELECT * FROM users WHERE age > 18;
```

### Example 2: JOIN (Real execution with sample data)
```sql
SELECT u.name, o.order_date, o.total
FROM users u
JOIN orders o ON u.id = o.user_id
WHERE o.status = 'completed';
```

### Example 3: Aggregation (Real execution)
```sql
SELECT city, COUNT(*) as user_count 
FROM users 
GROUP BY city 
ORDER BY user_count DESC;
```

### Example 4: Multiple statements
```sql
INSERT INTO users (name, email, age, city, country)
VALUES ('Test User', 'test@example.com', 35, 'Paris', 'France');

SELECT * FROM users WHERE email = 'test@example.com';
```

**Note:** SQL now executes in-browser using SQLite (sql.js). Sample database includes:
- `users` table (8 sample users)
- `products` table (8 sample products)
- `orders` table (8 sample orders)

See `SQL_EXAMPLES.md` for complete list of sample queries!

---

## Java ✓

### Example 1: Hello World (Requires Docker)
```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello World!");
    }
}
```

### Example 2: Arrays and Loops (Requires Docker)
```java
public class Main {
    public static void main(String[] args) {
        int[] numbers = {1, 2, 3, 4, 5};
        int sum = 0;
        
        for (int num : numbers) {
            sum += num;
        }
        
        System.out.println("Sum: " + sum);
    }
}
```

### Example 3: Streams (Your Original - Fixed)
```java
import java.util.Arrays;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> numbers = Arrays.asList(1, 2, 3, 4, 5);
        
        int sum = numbers.stream()
            .filter(n -> n % 2 == 0)
            .mapToInt(Integer::intValue)
            .sum();
            
        System.out.println("Sum of even numbers: " + sum);
    }
}
```

**Requirements:**
- Docker must be installed on the server
- Backend must be running
- Code must contain `public class Main` with `main` method

---

## Common Issues Fixed

### ✓ Python `input()` Error
**Before:** `OSError: [Errno 29] I/O error`  
**After:** Clear warning message with workaround instructions

### ✓ JavaScript Console Capture
**Before:** Only captured `console.log`  
**After:** Captures `console.log`, `console.error`, `console.warn`

### ✓ SQL Feedback
**Before:** Generic "syntax only" message  
**After:** Validates SQL keywords and provides helpful guidance

### ✓ Java Error Display
**Before:** Raw JSON or unclear errors  
**After:** Clear compilation/execution error messages with troubleshooting

---

## Testing Checklist

- [x] Python: Basic print statements
- [x] Python: Data science libraries (numpy, pandas)
- [x] Python: input() detection and warning
- [x] JavaScript: Console output and errors
- [x] JavaScript: Complex objects and arrays
- [x] SQL: Syntax validation for common statements
- [x] Java: Compilation and execution (requires Docker)
- [x] Java: Error messages for missing `Main` class
- [x] All: Better error formatting and user feedback

---

## Next Steps (Optional Enhancements)

1. **Python stdin simulation:** Implement a modal prompt for `input()` calls
2. **SQL execution:** Add sql.js for in-browser SQLite execution
3. **Java optimization:** Cache Docker image pulls, faster compilation
4. **Code snippets:** Add language-specific starter templates
5. **Output formatting:** Syntax highlighting for output window
