# SQL Query Examples

The SQL editor now executes queries in-browser using SQLite (sql.js)!

## Sample Database Schema

### 📋 Tables Available

#### `users` table
- id (INTEGER PRIMARY KEY)
- name (TEXT)
- email (TEXT UNIQUE)
- age (INTEGER)
- city (TEXT)
- country (TEXT)
- created_at (TEXT)

Sample data: 8 users (Alice, Bob, Charlie, Diana, Eve, Frank, Grace, Henry)

#### `products` table
- id (INTEGER PRIMARY KEY)
- name (TEXT)
- category (TEXT)
- price (DECIMAL)
- stock (INTEGER)
- description (TEXT)

Sample data: 8 products (Laptop, Mouse, Chair, Monitor, Keyboard, Lamp, Notebooks, Webcam)

#### `orders` table
- id (INTEGER PRIMARY KEY)
- user_id (INTEGER, FK → users)
- product_id (INTEGER, FK → products)
- quantity (INTEGER)
- total (DECIMAL)
- status (TEXT: pending/shipped/completed)
- order_date (TEXT)

Sample data: 8 orders linking users and products

---

## 🔍 SELECT Queries

### Basic SELECT
```sql
SELECT * FROM users;
```

### Filter by condition
```sql
SELECT * FROM users WHERE age > 18;
```

### Filter by multiple conditions
```sql
SELECT name, email, age FROM users 
WHERE age >= 20 AND age <= 30;
```

### Order results
```sql
SELECT name, age, city FROM users 
ORDER BY age DESC;
```

### Count rows
```sql
SELECT COUNT(*) as total_users FROM users;
```

### Group and aggregate
```sql
SELECT city, COUNT(*) as user_count 
FROM users 
GROUP BY city 
ORDER BY user_count DESC;
```

---

## 🔗 JOIN Queries

### Simple JOIN
```sql
SELECT u.name, o.order_date, o.total
FROM users u
JOIN orders o ON u.id = o.user_id;
```

### JOIN with product details
```sql
SELECT u.name as customer, p.name as product, o.quantity, o.total
FROM orders o
JOIN users u ON o.user_id = u.id
JOIN products p ON o.product_id = p.id;
```

### Filter JOIN results
```sql
SELECT u.name, p.name as product, o.total
FROM orders o
JOIN users u ON o.user_id = u.id
JOIN products p ON o.product_id = p.id
WHERE o.status = 'completed';
```

### LEFT JOIN (show users without orders)
```sql
SELECT u.name, COUNT(o.id) as order_count
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
GROUP BY u.id, u.name
ORDER BY order_count DESC;
```

---

## 📊 Aggregation Queries

### Total sales by product
```sql
SELECT p.name, SUM(o.total) as total_sales, SUM(o.quantity) as units_sold
FROM orders o
JOIN products p ON o.product_id = p.id
GROUP BY p.id, p.name
ORDER BY total_sales DESC;
```

### Average order value
```sql
SELECT AVG(total) as avg_order_value FROM orders;
```

### Orders by status
```sql
SELECT status, COUNT(*) as count, SUM(total) as total_value
FROM orders
GROUP BY status;
```

### Top customers by spending
```sql
SELECT u.name, u.email, SUM(o.total) as total_spent
FROM users u
JOIN orders o ON u.id = o.user_id
GROUP BY u.id, u.name, u.email
ORDER BY total_spent DESC
LIMIT 3;
```

---

## 🔧 Data Manipulation

### INSERT new user
```sql
INSERT INTO users (name, email, age, city, country)
VALUES ('John Doe', 'john@example.com', 30, 'Paris', 'France');
```

### UPDATE user data
```sql
UPDATE users 
SET age = 26 
WHERE name = 'Alice Dubois';
```

### DELETE records
```sql
DELETE FROM orders WHERE status = 'pending';
```

### Multiple statements
```sql
INSERT INTO products (name, category, price, stock) 
VALUES ('USB Cable', 'Electronics', 9.99, 100);

SELECT * FROM products WHERE category = 'Electronics';
```

---

## 🎯 Advanced Queries

### Subquery example
```sql
SELECT name, age FROM users
WHERE age > (SELECT AVG(age) FROM users);
```

### CASE statement
```sql
SELECT name, age,
  CASE 
    WHEN age < 18 THEN 'Minor'
    WHEN age < 30 THEN 'Young Adult'
    WHEN age < 50 THEN 'Adult'
    ELSE 'Senior'
  END as age_group
FROM users;
```

### Products low in stock
```sql
SELECT name, stock, price
FROM products
WHERE stock < 20
ORDER BY stock ASC;
```

### Date filtering (recent orders)
```sql
SELECT u.name, o.order_date, o.total
FROM orders o
JOIN users u ON o.user_id = u.id
WHERE o.order_date >= '2025-12-01'
ORDER BY o.order_date DESC;
```

---

## 💡 Tips

1. **Multiple statements:** Separate queries with semicolons (;)
2. **Case sensitivity:** SQL keywords are case-insensitive, but it's convention to use UPPERCASE
3. **Table aliases:** Use `AS` or shorthand (e.g., `users u`)
4. **Result limit:** Output displays first 50 rows automatically
5. **Fresh data:** Database resets on page reload (in-memory only)

---

## ⚠️ Limitations

- **In-memory only:** Data doesn't persist (refreshing page resets database)
- **SQLite syntax:** Some PostgreSQL/MySQL-specific features may not work
- **No authentication:** All queries run without user/permission checks
- **Performance:** Large result sets may be slow in browser

---

## 🚀 Try These Challenges

1. Find all users from Paris older than 25
2. Calculate total revenue from all completed orders
3. List products that have never been ordered
4. Find the user with the most orders
5. Create a report showing orders per month
6. Update all pending orders to 'shipped' status
7. Find products with stock below average
8. Calculate average age by city

Happy querying! 🎉
