# Code Examples for Data Engineering Practice

## Python with Data Libraries

### Example 1: Pandas DataFrame
```python
import pandas as pd
import numpy as np

# Create a sample dataset
data = {
    'name': ['Alice', 'Bob', 'Charlie', 'David'],
    'age': [25, 30, 35, 28],
    'salary': [50000, 60000, 75000, 55000]
}

df = pd.DataFrame(data)
print("Original DataFrame:")
print(df)

# Calculate statistics
print("\nStatistics:")
print(f"Average age: {df['age'].mean()}")
print(f"Total salary: {df['salary'].sum()}")
```

### Example 2: NumPy Operations
```python
import numpy as np

# Create arrays
arr1 = np.array([1, 2, 3, 4, 5])
arr2 = np.array([10, 20, 30, 40, 50])

print("Array 1:", arr1)
print("Array 2:", arr2)
print("Sum:", arr1 + arr2)
print("Mean:", np.mean(arr1))
print("Standard deviation:", np.std(arr2))
```

### Example 3: Data Processing
```python
import pandas as pd

# Sample sales data
sales = pd.DataFrame({
    'product': ['A', 'B', 'A', 'C', 'B', 'A'],
    'quantity': [10, 15, 20, 5, 12, 8],
    'price': [100, 200, 100, 300, 200, 100]
})

# Calculate total revenue per product
sales['revenue'] = sales['quantity'] * sales['price']
summary = sales.groupby('product')['revenue'].sum()

print("Revenue by product:")
print(summary)
```

## SQL Examples

### Example 1: Basic SELECT
```sql
SELECT 
    customer_id,
    first_name,
    last_name,
    email
FROM customers
WHERE country = 'France'
ORDER BY last_name;
```

### Example 2: JOIN and GROUP BY
```sql
SELECT 
    p.product_name,
    COUNT(o.order_id) as total_orders,
    SUM(o.quantity) as total_quantity,
    SUM(o.quantity * p.price) as total_revenue
FROM orders o
JOIN products p ON o.product_id = p.product_id
GROUP BY p.product_name
HAVING total_revenue > 10000
ORDER BY total_revenue DESC;
```

### Example 3: Window Functions
```sql
SELECT 
    employee_id,
    department,
    salary,
    AVG(salary) OVER (PARTITION BY department) as dept_avg_salary,
    RANK() OVER (PARTITION BY department ORDER BY salary DESC) as salary_rank
FROM employees;
```

### Example 4: Common Table Expressions (CTE)
```sql
WITH monthly_sales AS (
    SELECT 
        DATE_TRUNC('month', order_date) as month,
        SUM(total_amount) as revenue
    FROM orders
    GROUP BY DATE_TRUNC('month', order_date)
)
SELECT 
    month,
    revenue,
    LAG(revenue) OVER (ORDER BY month) as prev_month_revenue,
    revenue - LAG(revenue) OVER (ORDER BY month) as revenue_growth
FROM monthly_sales
ORDER BY month DESC;
```

## Java Examples

### Example 1: Basic ArrayList
```java
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<String> names = new ArrayList<>();
        names.add("Alice");
        names.add("Bob");
        names.add("Charlie");
        
        System.out.println("Names: " + names);
        
        for (String name : names) {
            System.out.println("Hello, " + name);
        }
    }
}
```

### Example 2: HashMap Processing
```java
import java.util.HashMap;
import java.util.Map;

public class DataProcessor {
    public static void main(String[] args) {
        Map<String, Integer> sales = new HashMap<>();
        sales.put("Product A", 100);
        sales.put("Product B", 200);
        sales.put("Product C", 150);
        
        int total = 0;
        for (Map.Entry<String, Integer> entry : sales.entrySet()) {
            System.out.println(entry.getKey() + ": " + entry.getValue());
            total += entry.getValue();
        }
        
        System.out.println("Total sales: " + total);
    }
}
```

### Example 3: Stream API
```java
import java.util.Arrays;
import java.util.List;

public class StreamExample {
    public static void main(String[] args) {
        List<Integer> numbers = Arrays.asList(1, 2, 3, 4, 5, 6, 7, 8, 9, 10);
        
        // Filter even numbers and calculate sum
        int sum = numbers.stream()
            .filter(n -> n % 2 == 0)
            .mapToInt(Integer::intValue)
            .sum();
            
        System.out.println("Sum of even numbers: " + sum);
    }
}
```

## JavaScript Examples

### Example 1: Array Operations
```javascript
const data = [
    { name: 'Alice', age: 25, salary: 50000 },
    { name: 'Bob', age: 30, salary: 60000 },
    { name: 'Charlie', age: 35, salary: 75000 }
];

// Calculate average salary
const avgSalary = data.reduce((sum, emp) => sum + emp.salary, 0) / data.length;
console.log("Average salary:", avgSalary);

// Filter employees older than 25
const experienced = data.filter(emp => emp.age > 25);
console.log("Experienced employees:", experienced);
```

### Example 2: Data Transformation
```javascript
const sales = [
    { product: 'A', quantity: 10, price: 100 },
    { product: 'B', quantity: 15, price: 200 },
    { product: 'A', quantity: 20, price: 100 }
];

// Calculate revenue
const withRevenue = sales.map(sale => ({
    ...sale,
    revenue: sale.quantity * sale.price
}));

console.log("Sales with revenue:", withRevenue);
```
