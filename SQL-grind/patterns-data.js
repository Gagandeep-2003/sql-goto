// ============================================================
// SQL GRIND — Complete Patterns Data
// All 8 categories with SQL, sample tables, and practice questions
// ============================================================

const PATTERNS_DATA = {

  // ──────────────────────────────────────────
  // DECISION GUIDES (Landing Page)
  // ──────────────────────────────────────────
  decisionGuides: [
    {
      question: 'Question says "rank / top-N / running total / moving average / compare row to previous" →',
      items: [
        { condition: 'Rank within group', answer: 'RANK() / DENSE_RANK() OVER (PARTITION BY ...)' },
        { condition: 'Running total', answer: 'SUM() OVER (ORDER BY date ROWS UNBOUNDED)' },
        { condition: 'Prev/next row', answer: 'LAG() / LEAD()' },
        { condition: 'Moving avg', answer: 'AVG() OVER (ROWS 6 PRECEDING)' }
      ]
    },
    {
      question: 'Question says "per group / each department / highest per category / count by" →',
      items: [
        { condition: 'Simple total', answer: 'GROUP BY + aggregate' },
        { condition: 'Filter on aggregate', answer: 'HAVING clause' },
        { condition: 'Top-1 per group', answer: 'ROW_NUMBER() + WHERE rn=1' }
      ]
    },
    {
      question: 'Question involves multiple tables / existence checks / "find X not in Y" →',
      items: [
        { condition: 'Combine tables', answer: 'JOIN (INNER / LEFT / FULL)' },
        { condition: 'Exists check', answer: 'EXISTS / IN / NOT IN' },
        { condition: 'Not in another table', answer: 'LEFT JOIN ... WHERE B.id IS NULL' },
        { condition: 'Self-reference', answer: 'Self JOIN / CTE recursive' }
      ]
    },
    {
      question: 'Question says "consecutive / streak / missing / sequence / island" →',
      items: [
        { condition: 'Streak / consecutive', answer: 'ROW_NUMBER() - dense_rank trick' },
        { condition: 'Missing numbers', answer: 'Generate series + LEFT JOIN' },
        { condition: 'Session grouping', answer: 'LAG gap detect + cumulative SUM' }
      ]
    },
    {
      question: 'Question needs reusable subquery / complex multi-step logic / recursion →',
      items: [
        { condition: 'Readable multi-step', answer: 'WITH cte AS (...) CTE chain' },
        { condition: 'Filter by aggregate', answer: 'Subquery in WHERE/HAVING' },
        { condition: 'Hierarchy / tree', answer: 'Recursive CTE' }
      ]
    }
  ],

  // ──────────────────────────────────────────
  // QUICK REFERENCE PILLS
  // ──────────────────────────────────────────
  quickRef: [
    { text: 'rank within group → DENSE_RANK() OVER (PARTITION BY...)', color: 'purple' },
    { text: 'pick 1 per group → ROW_NUMBER() WHERE rn=1', color: 'purple' },
    { text: 'prev row value → LAG(col) OVER (ORDER BY...)', color: 'blue' },
    { text: 'running total → SUM() OVER (ROWS UNBOUNDED PRECEDING)', color: 'blue' },
    { text: 'moving avg → AVG() OVER (ROWS N PRECEDING)', color: 'blue' },
    { text: 'not in table → LEFT JOIN ... IS NULL / NOT EXISTS', color: 'green' },
    { text: 'consecutive streak → ROW_NUMBER - DENSE_RANK trick', color: 'green' },
    { text: 'sessions → LAG gap detect + SUM(new_session) OVER', color: 'green' },
    { text: 'filter on aggregate → HAVING (not WHERE)', color: 'amber' },
    { text: 'conditional count → SUM(CASE WHEN x THEN 1 ELSE 0 END)', color: 'amber' },
    { text: 'multi-step logic → WITH cte AS (...) chain', color: 'amber' },
    { text: 'org tree → RECURSIVE CTE', color: 'amber' }
  ],

  // ──────────────────────────────────────────
  // CATEGORIES
  // ──────────────────────────────────────────
  categories: [

    // ═══════════════════════════════════════
    // 1 & 2: AGGREGATION
    // ═══════════════════════════════════════
    {
      id: 'aggregation',
      title: 'Aggregation Patterns',
      icon: '📊',
      iconBg: '#D1FAE5',
      subtitle: 'GROUP BY, HAVING, conditional aggregation — the bread and butter',
      patterns: [
        {
          title: 'Basic GROUP BY + HAVING',
          difficulty: 'easy',
          desc: 'Count/sum per group, filter on aggregate result',
          sql: `-- Departments with avg salary > 70k
SELECT department,
       AVG(salary) AS avg_sal,
       COUNT(*) AS headcount
FROM employees
GROUP BY department
HAVING AVG(salary) > 70000
ORDER BY avg_sal DESC;`,
          tables: [
            {
              name: 'employees',
              columns: ['employee_id', 'name', 'department', 'salary'],
              rows: [
                [1, 'Alice', 'Engineering', 95000],
                [2, 'Bob', 'Engineering', 88000],
                [3, 'Carol', 'Marketing', 62000],
                [4, 'Dave', 'Marketing', 58000],
                [5, 'Eve', 'Sales', 72000],
                [6, 'Frank', 'Engineering', 91000],
                [7, 'Grace', 'Sales', 68000]
              ]
            }
          ],
          whenToUse: {
            label: 'When to use',
            text: 'Any "per group" question. Key insight: WHERE filters rows before GROUP BY, HAVING filters groups after.'
          }
        },
        {
          title: 'Conditional Aggregation (CASE inside agg)',
          difficulty: 'medium',
          desc: 'Pivot-style counts without actual PIVOT',
          sql: `-- Count by status in one row per group
SELECT product_id,
  SUM(CASE WHEN status='sold'
            THEN 1 ELSE 0 END) AS sold,
  SUM(CASE WHEN status='returned'
            THEN 1 ELSE 0 END) AS returned
FROM orders
GROUP BY product_id;`,
          tables: [
            {
              name: 'orders',
              columns: ['order_id', 'product_id', 'status', 'amount'],
              rows: [
                [101, 'P1', 'sold', 29.99],
                [102, 'P1', 'sold', 29.99],
                [103, 'P1', 'returned', 29.99],
                [104, 'P2', 'sold', 49.99],
                [105, 'P2', 'returned', 49.99],
                [106, 'P3', 'sold', 19.99]
              ]
            }
          ],
          whenToUse: {
            label: 'When to use',
            text: '"How many X vs Y per group". Classic pattern for yes/no splits, status breakdowns, cohort pivots.'
          }
        },
        {
          title: 'ROLLUP / CUBE for subtotals',
          difficulty: 'medium',
          desc: 'Auto-generate grand totals + sub-totals',
          sql: `-- Sales by region + product + grand total
SELECT region, product,
       SUM(revenue) AS total
FROM sales
GROUP BY ROLLUP(region, product);
-- NULL in group col = subtotal row
-- GROUPING(region) = 1 means that row
-- is a subtotal/grand total`,
          tables: [
            {
              name: 'sales',
              columns: ['sale_id', 'region', 'product', 'revenue'],
              rows: [
                [1, 'East', 'Widget', 500],
                [2, 'East', 'Gadget', 300],
                [3, 'West', 'Widget', 450],
                [4, 'West', 'Gadget', 600],
                [5, 'East', 'Widget', 200],
                [6, 'West', 'Widget', 350]
              ]
            }
          ],
          whenToUse: {
            label: 'When to use',
            text: 'Reports needing subtotals and grand totals. Use GROUPING() function to distinguish NULL subtotals from real NULLs.'
          }
        },
        {
          title: 'FILTER clause (modern SQL)',
          difficulty: 'key',
          desc: 'Cleaner than CASE WHEN inside aggregates',
          sql: `-- PostgreSQL / modern databases
SELECT department,
  COUNT(*) FILTER (WHERE active=1) AS active,
  AVG(salary) FILTER (WHERE level='senior')
               AS senior_avg
FROM employees
GROUP BY department;`,
          tables: [
            {
              name: 'employees',
              columns: ['employee_id', 'name', 'department', 'level', 'salary', 'active'],
              rows: [
                [1, 'Alice', 'Eng', 'senior', 95000, 1],
                [2, 'Bob', 'Eng', 'junior', 65000, 1],
                [3, 'Carol', 'Eng', 'senior', 92000, 0],
                [4, 'Dave', 'Sales', 'senior', 78000, 1],
                [5, 'Eve', 'Sales', 'junior', 55000, 1]
              ]
            }
          ],
          whenToUse: {
            label: 'When to use',
            text: 'Same as conditional aggregation but cleaner syntax. Shows interviewer you know modern SQL.'
          }
        },
        {
          title: 'GROUP BY with Multiple Aggregates',
          difficulty: 'easy',
          desc: 'Combine COUNT, SUM, AVG, MIN, MAX in one query',
          sql: `-- Full stats per department
SELECT department,
       COUNT(*) AS total_emps,
       SUM(salary) AS total_payroll,
       AVG(salary) AS avg_salary,
       MIN(salary) AS min_salary,
       MAX(salary) AS max_salary
FROM employees
GROUP BY department
ORDER BY total_payroll DESC;`,
          tables: [
            {
              name: 'employees',
              columns: ['employee_id', 'name', 'department', 'salary'],
              rows: [
                [1, 'Alice', 'Engineering', 95000],
                [2, 'Bob', 'Engineering', 88000],
                [3, 'Carol', 'Marketing', 62000],
                [4, 'Dave', 'Engineering', 91000],
                [5, 'Eve', 'Marketing', 58000]
              ]
            }
          ],
          whenToUse: {
            label: 'When to use',
            text: 'When you need a statistical summary per group. Remember: every non-aggregated column must be in GROUP BY.'
          }
        },
        {
          title: 'COUNT(*) vs COUNT(col) vs COUNT(DISTINCT)',
          difficulty: 'key',
          desc: 'Three different counts — know the difference',
          sql: `-- The three COUNTs explained
SELECT department,
  COUNT(*) AS all_rows,         -- includes NULLs
  COUNT(bonus) AS has_bonus,    -- skips NULLs
  COUNT(DISTINCT level) AS levels -- unique non-NULL
FROM employees
GROUP BY department;`,
          tables: [
            {
              name: 'employees',
              columns: ['employee_id', 'department', 'level', 'bonus'],
              rows: [
                [1, 'Eng', 'senior', 5000],
                [2, 'Eng', 'senior', null],
                [3, 'Eng', 'junior', 2000],
                [4, 'Sales', 'senior', 4000],
                [5, 'Sales', 'junior', null]
              ]
            }
          ],
          whenToUse: {
            label: 'Critical difference',
            text: 'COUNT(*) = all rows. COUNT(col) = non-NULL values in col. COUNT(DISTINCT col) = unique non-NULL values. This is a top interview question.'
          }
        }
      ],
      practiceQuestions: [
        {
          title: 'Revenue by Category',
          description: 'Find the total revenue and average order value for each product category. Only show categories with more than $1000 in total revenue.',
          hint: 'Use GROUP BY with HAVING on SUM()',
          tables: [
            {
              name: 'order_items',
              columns: ['item_id', 'category', 'product_name', 'price', 'quantity'],
              rows: [
                [1, 'Electronics', 'Phone Case', 15.99, 3],
                [2, 'Electronics', 'Charger', 24.99, 2],
                [3, 'Books', 'SQL Guide', 39.99, 1],
                [4, 'Electronics', 'Headphones', 89.99, 4],
                [5, 'Clothing', 'T-Shirt', 19.99, 5],
                [6, 'Books', 'Python 101', 29.99, 2],
                [7, 'Clothing', 'Jacket', 79.99, 1],
                [8, 'Electronics', 'Mouse', 35.99, 3]
              ]
            }
          ]
        },
        {
          title: 'Status Breakdown per User',
          description: 'For each user, count how many tasks are "completed", "in_progress", and "pending" using conditional aggregation (CASE WHEN inside SUM).',
          hint: 'SUM(CASE WHEN status = "completed" THEN 1 ELSE 0 END)',
          tables: [
            {
              name: 'tasks',
              columns: ['task_id', 'user_id', 'task_name', 'status'],
              rows: [
                [1, 'U1', 'Design mockup', 'completed'],
                [2, 'U1', 'Write specs', 'completed'],
                [3, 'U1', 'Code review', 'in_progress'],
                [4, 'U2', 'Fix bug #42', 'completed'],
                [5, 'U2', 'Deploy v2', 'pending'],
                [6, 'U2', 'Write tests', 'in_progress'],
                [7, 'U3', 'Update docs', 'pending'],
                [8, 'U3', 'Refactor API', 'pending']
              ]
            }
          ]
        },
        {
          title: 'Departments with Only Senior Staff',
          description: 'Find departments where ALL employees have level = "senior". (Hint: count total vs count senior, compare.)',
          hint: 'HAVING COUNT(*) = COUNT(CASE WHEN level = "senior" ...)',
          tables: [
            {
              name: 'staff',
              columns: ['staff_id', 'department', 'name', 'level'],
              rows: [
                [1, 'Legal', 'Amy', 'senior'],
                [2, 'Legal', 'Ben', 'senior'],
                [3, 'Ops', 'Carl', 'senior'],
                [4, 'Ops', 'Dana', 'junior'],
                [5, 'Finance', 'Eli', 'senior'],
                [6, 'Finance', 'Fay', 'senior']
              ]
            }
          ]
        }
      ]
    },

    // ═══════════════════════════════════════
    // 3 & 4: WINDOW FUNCTIONS
    // ═══════════════════════════════════════
    {
      id: 'window',
      title: 'Window Functions — The #1 Interview Topic',
      icon: '🪟',
      iconBg: '#EDE9FE',
      subtitle: 'OVER(), PARTITION BY, ROWS/RANGE — master these and 60% of hard questions become medium',
      anatomy: {
        title: 'Window Function Anatomy',
        sql: `function_name() OVER (
  PARTITION BY col1        -- reset per group (optional)
  ORDER BY     col2        -- defines row order within partition
  ROWS BETWEEN N PRECEDING
             AND CURRENT ROW  -- frame (optional)
)`,
        pills: [
          { text: 'PARTITION BY = "reset counter per group"', color: 'purple' },
          { text: 'ORDER BY = "which row is \'before\' which"', color: 'blue' },
          { text: 'No PARTITION BY = whole table is one window', color: 'green' },
          { text: 'Rows vs Range: ROWS is physical, RANGE is logical', color: 'amber' }
        ]
      },
      patterns: [
        {
          title: 'Running Total / Cumulative Sum',
          difficulty: 'easy',
          desc: 'SUM that grows row by row',
          sql: `SELECT date, amount,
  SUM(amount) OVER (
    ORDER BY date
    ROWS BETWEEN UNBOUNDED PRECEDING
             AND CURRENT ROW
  ) AS running_total
FROM transactions;`,
          tables: [
            {
              name: 'transactions',
              columns: ['txn_id', 'date', 'amount'],
              rows: [
                [1, '2024-01-01', 100],
                [2, '2024-01-02', 250],
                [3, '2024-01-03', 75],
                [4, '2024-01-04', 300],
                [5, '2024-01-05', 150]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"running total", "cumulative", "total so far", "rolling sum"'
          }
        },
        {
          title: 'Moving Average',
          difficulty: 'medium',
          desc: 'Average of last N rows (sliding window)',
          sql: `-- 7-day rolling average
SELECT date, revenue,
  AVG(revenue) OVER (
    ORDER BY date
    ROWS BETWEEN 6 PRECEDING
             AND CURRENT ROW
  ) AS moving_avg_7d
FROM daily_sales;`,
          tables: [
            {
              name: 'daily_sales',
              columns: ['date', 'revenue'],
              rows: [
                ['2024-01-01', 1200],
                ['2024-01-02', 1500],
                ['2024-01-03', 980],
                ['2024-01-04', 1750],
                ['2024-01-05', 1100],
                ['2024-01-06', 2000],
                ['2024-01-07', 1800],
                ['2024-01-08', 1350]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"7-day avg", "trailing average", "smoothed trend", "rolling window"'
          }
        },
        {
          title: 'LAG / LEAD — Compare to Adjacent Row',
          difficulty: 'medium',
          desc: 'Access previous or next row\'s value',
          sql: `-- Month-over-month growth %
SELECT month, revenue,
  LAG(revenue) OVER (ORDER BY month)
               AS prev_month,
  revenue - LAG(revenue) OVER (
               ORDER BY month) AS mom_delta,
  LEAD(revenue, 1, 0) OVER (ORDER BY month)
               AS next_month
FROM monthly_revenue;`,
          tables: [
            {
              name: 'monthly_revenue',
              columns: ['month', 'revenue'],
              rows: [
                ['2024-01', 45000],
                ['2024-02', 52000],
                ['2024-03', 48000],
                ['2024-04', 61000],
                ['2024-05', 58000]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"compared to previous", "growth from last period", "day-over-day change", "next row value"'
          }
        },
        {
          title: 'FIRST_VALUE / LAST_VALUE / NTH_VALUE',
          difficulty: 'medium',
          desc: 'Grab specific row\'s value within window',
          sql: `-- First purchase date per customer
SELECT customer_id, order_date,
  FIRST_VALUE(order_date) OVER (
    PARTITION BY customer_id
    ORDER BY order_date
    ROWS UNBOUNDED PRECEDING
  ) AS first_order_date
FROM orders;`,
          tables: [
            {
              name: 'orders',
              columns: ['order_id', 'customer_id', 'order_date', 'amount'],
              rows: [
                [1, 'C1', '2024-01-15', 120],
                [2, 'C1', '2024-03-22', 85],
                [3, 'C2', '2024-02-10', 200],
                [4, 'C1', '2024-05-01', 150],
                [5, 'C2', '2024-04-18', 95]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"first event per user", "most recent value", "compare to first row in group"'
          }
        },
        {
          title: 'Percent of Total within Group',
          difficulty: 'medium',
          desc: 'Each row as % of its partition total',
          sql: `-- Each product's % of category revenue
SELECT category, product, revenue,
  ROUND(
    revenue * 100.0 /
    SUM(revenue) OVER
      (PARTITION BY category), 2
  ) AS pct_of_category
FROM sales;`,
          tables: [
            {
              name: 'sales',
              columns: ['product', 'category', 'revenue'],
              rows: [
                ['Laptop', 'Electronics', 5000],
                ['Phone', 'Electronics', 3000],
                ['Tablet', 'Electronics', 2000],
                ['Desk', 'Furniture', 800],
                ['Chair', 'Furniture', 1200]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"share of total", "percentage within group", "contribution to category"'
          }
        },
        {
          title: 'NTILE — Percentile Buckets',
          difficulty: 'medium',
          desc: 'Divide rows into N equal buckets',
          sql: `-- Split customers into 4 spend quartiles
SELECT customer_id, total_spend,
  NTILE(4) OVER (
    ORDER BY total_spend DESC
  ) AS quartile
-- 1 = top 25%, 4 = bottom 25%
FROM customers;`,
          tables: [
            {
              name: 'customers',
              columns: ['customer_id', 'name', 'total_spend'],
              rows: [
                ['C1', 'Alice', 12500],
                ['C2', 'Bob', 8200],
                ['C3', 'Carol', 15800],
                ['C4', 'Dave', 3100],
                ['C5', 'Eve', 9700],
                ['C6', 'Frank', 6400],
                ['C7', 'Grace', 11300],
                ['C8', 'Hank', 4800]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"top quartile", "split into deciles", "which bucket", "percentile segment"'
          }
        },
        {
          title: 'CUME_DIST & PERCENT_RANK',
          difficulty: 'hard',
          desc: 'What fraction of rows are ≤ this row\'s value?',
          sql: `-- What percentile is each employee's salary?
SELECT name, department, salary,
  ROUND(PERCENT_RANK() OVER (
    PARTITION BY department
    ORDER BY salary
  ) * 100, 1) AS pct_rank,
  ROUND(CUME_DIST() OVER (
    PARTITION BY department
    ORDER BY salary
  ) * 100, 1) AS cume_pct
FROM employees;
-- PERCENT_RANK: (rank-1)/(total-1)
-- CUME_DIST: rank/total`,
          tables: [
            {
              name: 'employees',
              columns: ['employee_id', 'name', 'department', 'salary'],
              rows: [
                [1, 'Alice', 'Eng', 95000],
                [2, 'Bob', 'Eng', 72000],
                [3, 'Carol', 'Eng', 88000],
                [4, 'Dave', 'Sales', 65000],
                [5, 'Eve', 'Sales', 78000],
                [6, 'Frank', 'Sales', 71000]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"what percentile", "relative ranking as percentage", "fraction of rows below"'
          }
        }
      ],
      practiceQuestions: [
        {
          title: 'Running Balance per Account',
          description: 'Calculate the running balance for each bank account, ordered by transaction date. Show account_id, txn_date, amount, and running_balance.',
          hint: 'SUM(amount) OVER (PARTITION BY account_id ORDER BY txn_date ROWS UNBOUNDED PRECEDING)',
          tables: [
            {
              name: 'bank_transactions',
              columns: ['txn_id', 'account_id', 'txn_date', 'amount'],
              rows: [
                [1, 'A1', '2024-01-01', 1000],
                [2, 'A1', '2024-01-03', -200],
                [3, 'A2', '2024-01-01', 5000],
                [4, 'A1', '2024-01-05', 500],
                [5, 'A2', '2024-01-04', -1500],
                [6, 'A1', '2024-01-07', -300],
                [7, 'A2', '2024-01-06', 800]
              ]
            }
          ]
        },
        {
          title: 'Day-over-Day Sales Change',
          description: 'For each day, show the revenue, previous day revenue, and the percentage change from the previous day. Format the percentage to 1 decimal.',
          hint: 'Use LAG() to get previous day revenue, then calculate percentage change',
          tables: [
            {
              name: 'daily_revenue',
              columns: ['sale_date', 'revenue'],
              rows: [
                ['2024-03-01', 2500],
                ['2024-03-02', 3100],
                ['2024-03-03', 2800],
                ['2024-03-04', 3500],
                ['2024-03-05', 3200],
                ['2024-03-06', 4100]
              ]
            }
          ]
        },
        {
          title: 'Top 2 Scores per Student per Subject',
          description: 'Each student has multiple test scores per subject. Find the top 2 scores for each student in each subject using ROW_NUMBER.',
          hint: 'ROW_NUMBER() OVER (PARTITION BY student_id, subject ORDER BY score DESC)',
          tables: [
            {
              name: 'test_scores',
              columns: ['score_id', 'student_id', 'subject', 'test_date', 'score'],
              rows: [
                [1, 'S1', 'Math', '2024-01-10', 85],
                [2, 'S1', 'Math', '2024-02-15', 92],
                [3, 'S1', 'Math', '2024-03-20', 78],
                [4, 'S1', 'English', '2024-01-12', 88],
                [5, 'S1', 'English', '2024-02-18', 90],
                [6, 'S2', 'Math', '2024-01-10', 95],
                [7, 'S2', 'Math', '2024-02-15', 88],
                [8, 'S2', 'English', '2024-01-12', 76]
              ]
            }
          ]
        }
      ]
    },

    // ═══════════════════════════════════════
    // 5 & 6: JOINS
    // ═══════════════════════════════════════
    {
      id: 'joins',
      title: 'Join Patterns',
      icon: '🔗',
      iconBg: '#FEF3C7',
      subtitle: 'The join TYPE is half the answer — pick wrong and your results are wrong',
      referenceTable: {
        title: 'Join Types Quick Reference',
        columns: ['Join Type', 'Returns', 'Classic Use Case', 'Trap'],
        rows: [
          ['INNER JOIN', 'Only matching rows in both tables', 'Get orders with their customers', 'Silently drops unmatched rows'],
          ['LEFT JOIN', 'All left rows + matched right (NULLs for no match)', 'Find customers with no orders', 'Forgetting NULL = "no match" not "missing data"'],
          ['FULL OUTER JOIN', 'All rows from both, NULLs where no match', 'Full reconciliation between two lists', 'Can produce huge result sets'],
          ['CROSS JOIN', 'Every row × every row (Cartesian)', 'Generate all date-product combinations', 'O(n²) — only use intentionally'],
          ['SELF JOIN', 'Table joined to itself with alias', 'Manager-employee, find duplicates', 'Must give each copy an alias']
        ]
      },
      patterns: [
        {
          title: 'Anti-Join — "Not in another table"',
          difficulty: 'key',
          desc: 'Find rows with NO match in the other table',
          sql: `-- Customers who never ordered
SELECT c.customer_id, c.name
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
WHERE o.customer_id IS NULL;

-- Equivalent with NOT EXISTS (often faster)
SELECT customer_id, name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.customer_id
);`,
          tables: [
            {
              name: 'customers',
              columns: ['customer_id', 'name', 'email'],
              rows: [
                [1, 'Alice', 'alice@mail.com'],
                [2, 'Bob', 'bob@mail.com'],
                [3, 'Carol', 'carol@mail.com'],
                [4, 'Dave', 'dave@mail.com']
              ]
            },
            {
              name: 'orders',
              columns: ['order_id', 'customer_id', 'amount', 'order_date'],
              rows: [
                [101, 1, 250, '2024-01-15'],
                [102, 1, 120, '2024-02-20'],
                [103, 3, 340, '2024-01-22']
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"never bought", "not in", "missing from", "no matching record", "without any"'
          }
        },
        {
          title: 'Self Join — Org Hierarchy / Pairs',
          difficulty: 'medium',
          desc: 'Same table referenced twice with different aliases',
          sql: `-- Employees with their manager names
SELECT e.name AS employee,
       m.name AS manager
FROM employees e
LEFT JOIN employees m
  ON e.manager_id = m.employee_id;

-- Pairs: all distinct pairs from same table
SELECT a.name, b.name
FROM users a JOIN users b
  ON a.id < b.id; -- < avoids duplicates`,
          tables: [
            {
              name: 'employees',
              columns: ['employee_id', 'name', 'manager_id'],
              rows: [
                [1, 'CEO Jane', null],
                [2, 'VP Mike', 1],
                [3, 'Dir Sarah', 1],
                [4, 'Mgr Tom', 2],
                [5, 'Dev Alice', 4],
                [6, 'Dev Bob', 4]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"manager of", "parent-child", "compare rows in same table", "all pairs of users"'
          }
        },
        {
          title: 'Multi-table Join with Aggregation',
          difficulty: 'medium',
          desc: 'Join + group in one query — order matters',
          sql: `-- Revenue per category from 3 tables
SELECT cat.name,
       COUNT(DISTINCT o.order_id) AS orders,
       SUM(oi.qty * oi.unit_price) AS revenue
FROM categories cat
JOIN products p  ON p.cat_id  = cat.id
JOIN order_items oi ON oi.prod_id = p.id
JOIN orders o    ON o.id = oi.order_id
GROUP BY cat.name
ORDER BY revenue DESC;`,
          tables: [
            {
              name: 'categories',
              columns: ['id', 'name'],
              rows: [[1, 'Electronics'], [2, 'Books'], [3, 'Clothing']]
            },
            {
              name: 'products',
              columns: ['id', 'name', 'cat_id', 'price'],
              rows: [[1, 'Phone', 1, 699], [2, 'Laptop', 1, 999], [3, 'Novel', 2, 15], [4, 'T-Shirt', 3, 25]]
            },
            {
              name: 'order_items',
              columns: ['id', 'order_id', 'prod_id', 'qty', 'unit_price'],
              rows: [[1, 101, 1, 1, 699], [2, 101, 3, 2, 15], [3, 102, 2, 1, 999], [4, 103, 4, 3, 25]]
            }
          ],
          whenToUse: {
            label: 'Tip',
            text: 'Always put the driving/smallest table first. Use COUNT(DISTINCT) when join might inflate rows.'
          }
        },
        {
          title: 'Deduplication after JOIN inflate',
          difficulty: 'hard',
          desc: 'Join multiplies rows — COUNT(*) lies',
          sql: `-- WRONG: inflated count due to join
SELECT COUNT(*) FROM orders o
JOIN order_items oi ON o.id = oi.order_id;

-- RIGHT: count distinct orders
SELECT COUNT(DISTINCT o.id) AS order_count
FROM orders o
JOIN order_items oi ON o.id = oi.order_id;

-- OR aggregate first, then join
SELECT o.id, agg.total_items
FROM orders o
JOIN (SELECT order_id, SUM(qty) total_items
      FROM order_items GROUP BY order_id) agg
ON o.id = agg.order_id;`,
          tables: [
            {
              name: 'orders',
              columns: ['id', 'customer_id', 'order_date'],
              rows: [
                [101, 1, '2024-01-15'],
                [102, 2, '2024-01-18']
              ]
            },
            {
              name: 'order_items',
              columns: ['id', 'order_id', 'product', 'qty'],
              rows: [
                [1, 101, 'Widget', 2],
                [2, 101, 'Gadget', 1],
                [3, 101, 'Bolt', 5],
                [4, 102, 'Widget', 3]
              ]
            }
          ],
          whenToUse: {
            label: 'Classic interview trap',
            text: '1-to-many join multiplies rows. Always ask yourself: "can one order have many items?" If yes, use COUNT(DISTINCT).'
          }
        },
        {
          title: 'CROSS JOIN for Combinations',
          difficulty: 'medium',
          desc: 'Generate every possible pairing of two sets',
          sql: `-- All possible date + product combos
-- (fill in missing data with 0)
SELECT d.date, p.product_name,
       COALESCE(s.units_sold, 0) AS units
FROM dates d
CROSS JOIN products p
LEFT JOIN sales s
  ON s.sale_date = d.date
  AND s.product_id = p.id
ORDER BY d.date, p.product_name;`,
          tables: [
            {
              name: 'dates',
              columns: ['date'],
              rows: [['2024-01-01'], ['2024-01-02'], ['2024-01-03']]
            },
            {
              name: 'products',
              columns: ['id', 'product_name'],
              rows: [[1, 'Widget'], [2, 'Gadget']]
            },
            {
              name: 'sales',
              columns: ['sale_date', 'product_id', 'units_sold'],
              rows: [
                ['2024-01-01', 1, 10],
                ['2024-01-01', 2, 5],
                ['2024-01-03', 1, 8]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"all possible combinations", "fill in missing dates", "every product on every day", "complete the grid"'
          }
        },
        {
          title: 'Non-Equi Join — Range Matching',
          difficulty: 'hard',
          desc: 'Join where condition is not = but BETWEEN or < / >',
          sql: `-- Assign grade based on score range
SELECT s.student, s.score, g.grade
FROM scores s
JOIN grade_ranges g
  ON s.score BETWEEN g.min_score AND g.max_score;

-- Find overlapping date ranges
SELECT a.event, b.event
FROM events a JOIN events b
  ON a.start_date <= b.end_date
 AND a.end_date >= b.start_date
 AND a.id < b.id;`,
          tables: [
            {
              name: 'scores',
              columns: ['student', 'score'],
              rows: [['Alice', 92], ['Bob', 78], ['Carol', 85], ['Dave', 61]]
            },
            {
              name: 'grade_ranges',
              columns: ['grade', 'min_score', 'max_score'],
              rows: [['A', 90, 100], ['B', 80, 89], ['C', 70, 79], ['D', 60, 69]]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"falls between", "in range", "overlapping periods", "which tier does this belong to"'
          }
        }
      ],
      practiceQuestions: [
        {
          title: 'Customers Without Reviews',
          description: 'Find all customers who have placed orders but never left a review. Show customer name and total orders.',
          hint: 'LEFT JOIN reviews, filter WHERE review_id IS NULL, then COUNT orders',
          tables: [
            {
              name: 'customers',
              columns: ['customer_id', 'name'],
              rows: [
                [1, 'Alice'], [2, 'Bob'], [3, 'Carol'], [4, 'Dave']
              ]
            },
            {
              name: 'orders',
              columns: ['order_id', 'customer_id', 'order_date'],
              rows: [
                [101, 1, '2024-01-10'], [102, 1, '2024-02-15'], [103, 2, '2024-01-20'],
                [104, 3, '2024-03-01'], [105, 4, '2024-01-25']
              ]
            },
            {
              name: 'reviews',
              columns: ['review_id', 'customer_id', 'product_id', 'rating'],
              rows: [
                [1, 1, 'P1', 5], [2, 3, 'P2', 4], [3, 1, 'P3', 3]
              ]
            }
          ]
        },
        {
          title: 'Employee-Manager Salary Comparison',
          description: 'List all employees who earn more than their direct manager. Show employee name, employee salary, manager name, manager salary.',
          hint: 'Self JOIN: employees e JOIN employees m ON e.manager_id = m.id, then WHERE e.salary > m.salary',
          tables: [
            {
              name: 'employees',
              columns: ['id', 'name', 'salary', 'manager_id'],
              rows: [
                [1, 'CEO Pat', 150000, null],
                [2, 'VP Quinn', 120000, 1],
                [3, 'Mgr Rita', 95000, 2],
                [4, 'Dev Sam', 105000, 3],
                [5, 'Dev Tina', 88000, 3]
              ]
            }
          ]
        },
        {
          title: 'Fill Missing Dates with Zero',
          description: 'Given a calendar table and a sales table, show revenue for every day in January 2024 — even days with no sales (show 0).',
          hint: 'CROSS JOIN or LEFT JOIN from calendar to sales, use COALESCE for 0',
          tables: [
            {
              name: 'calendar',
              columns: ['cal_date'],
              rows: [
                ['2024-01-01'], ['2024-01-02'], ['2024-01-03'], ['2024-01-04'], ['2024-01-05']
              ]
            },
            {
              name: 'daily_sales',
              columns: ['sale_date', 'revenue'],
              rows: [
                ['2024-01-01', 500], ['2024-01-03', 750], ['2024-01-05', 320]
              ]
            }
          ]
        }
      ]
    },

    // ═══════════════════════════════════════
    // 7 & 8: SUBQUERIES & CTEs
    // ═══════════════════════════════════════
    {
      id: 'subquery',
      title: 'Subqueries & CTEs',
      icon: '🧩',
      iconBg: '#FEE2E2',
      subtitle: 'When to use each, and how to chain complex multi-step logic',
      referenceTable: {
        title: 'CTE vs Subquery — Pick the right one',
        columns: ['Situation', 'Use CTE', 'Use Subquery'],
        rows: [
          ['Same intermediate used 2+ times', '✅ CTE — write once, reference by name', '❌ would duplicate code'],
          ['Multi-step logic (step A → B → C)', '✅ chain CTEs for clarity', '❌ nested subqueries get unreadable'],
          ['Quick filter in WHERE/HAVING', 'Overkill usually', '✅ inline subquery is fine'],
          ['Recursion (tree/hierarchy)', '✅ only CTEs support recursion', '❌ not possible'],
          ['Correlated (references outer query)', '❌ CTEs can\'t correlate', '✅ correlated subquery']
        ]
      },
      patterns: [
        {
          title: 'CTE Chain — Multi-step Analysis',
          difficulty: 'key',
          desc: 'Build complex queries step by step',
          sql: `WITH
-- Step 1: monthly revenue per customer
monthly AS (
  SELECT customer_id,
         DATE_TRUNC('month', order_date) mo,
         SUM(amount) revenue
  FROM orders
  GROUP BY 1,2
),
-- Step 2: rank months per customer
ranked AS (
  SELECT *,
    RANK() OVER (PARTITION BY customer_id
                  ORDER BY revenue DESC) rk
  FROM monthly
)
-- Final: best month per customer
SELECT customer_id, mo, revenue
FROM ranked WHERE rk = 1;`,
          tables: [
            {
              name: 'orders',
              columns: ['order_id', 'customer_id', 'order_date', 'amount'],
              rows: [
                [1, 'C1', '2024-01-10', 200],
                [2, 'C1', '2024-01-25', 150],
                [3, 'C1', '2024-02-14', 500],
                [4, 'C2', '2024-01-05', 300],
                [5, 'C2', '2024-02-20', 250],
                [6, 'C2', '2024-02-28', 100]
              ]
            }
          ],
          whenToUse: {
            label: 'When to use',
            text: 'Any question requiring 2+ transformation steps. CTEs make code reviewable — each step has a name and purpose.'
          }
        },
        {
          title: 'Correlated Subquery',
          difficulty: 'hard',
          desc: 'Subquery that references outer query per row',
          sql: `-- Employees earning more than their dept avg
SELECT name, department, salary
FROM employees e1
WHERE salary > (
  SELECT AVG(salary)
  FROM employees e2
  WHERE e2.department = e1.department
);
-- Runs once per outer row — can be slow
-- Window fn alternative is usually faster:
-- WHERE salary > AVG(salary) OVER (PARTITION BY dept)`,
          tables: [
            {
              name: 'employees',
              columns: ['employee_id', 'name', 'department', 'salary'],
              rows: [
                [1, 'Alice', 'Eng', 95000],
                [2, 'Bob', 'Eng', 72000],
                [3, 'Carol', 'Eng', 88000],
                [4, 'Dave', 'Sales', 65000],
                [5, 'Eve', 'Sales', 78000]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"more than average of their own group", "above their department\'s X". Always check if window function is faster.'
          }
        },
        {
          title: 'Recursive CTE — Hierarchy Traversal',
          difficulty: 'hard',
          desc: 'Walk org trees, category paths, connected graphs',
          sql: `WITH RECURSIVE org_tree AS (
  -- Base case: root node(s)
  SELECT id, name, manager_id, 0 AS depth
  FROM employees
  WHERE manager_id IS NULL

  UNION ALL

  -- Recursive case: children
  SELECT e.id, e.name, e.manager_id,
         ot.depth + 1
  FROM employees e
  JOIN org_tree ot ON e.manager_id = ot.id
)
SELECT * FROM org_tree ORDER BY depth;`,
          tables: [
            {
              name: 'employees',
              columns: ['id', 'name', 'manager_id'],
              rows: [
                [1, 'CEO', null],
                [2, 'VP Eng', 1],
                [3, 'VP Sales', 1],
                [4, 'Dir Frontend', 2],
                [5, 'Dir Backend', 2],
                [6, 'Sales Lead', 3]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"all subordinates of", "full hierarchy", "path from root to leaf", "find all ancestors"'
          }
        },
        {
          title: 'EXISTS vs IN vs JOIN — Performance',
          difficulty: 'key',
          desc: 'Same logic, different performance profiles',
          sql: `-- EXISTS: stops at first match (fastest for large sets)
SELECT * FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders WHERE customer_id=c.id
);
-- IN: evaluates full subquery result set
WHERE c.id IN (SELECT customer_id FROM orders)

-- NOT IN danger: if subquery has NULLs,
-- NOT IN returns 0 rows! Use NOT EXISTS instead`,
          tables: [
            {
              name: 'customers',
              columns: ['id', 'name'],
              rows: [[1, 'Alice'], [2, 'Bob'], [3, 'Carol']]
            },
            {
              name: 'orders',
              columns: ['order_id', 'customer_id'],
              rows: [[101, 1], [102, 1], [103, 3]]
            }
          ],
          whenToUse: {
            label: 'Critical trap',
            text: 'NOT IN with NULLs returns nothing. Always prefer NOT EXISTS for anti-pattern checks. This is a top interview gotcha.'
          }
        },
        {
          title: 'Scalar Subquery in SELECT',
          difficulty: 'medium',
          desc: 'Embed a single-value lookup in each row',
          sql: `-- Show each employee alongside company avg
SELECT name, salary,
  salary - (SELECT AVG(salary) FROM employees)
    AS diff_from_avg,
  (SELECT MAX(salary) FROM employees)
    AS company_max
FROM employees;`,
          tables: [
            {
              name: 'employees',
              columns: ['employee_id', 'name', 'salary'],
              rows: [
                [1, 'Alice', 95000],
                [2, 'Bob', 72000],
                [3, 'Carol', 88000],
                [4, 'Dave', 65000]
              ]
            }
          ],
          whenToUse: {
            label: 'When to use',
            text: 'When you need a global aggregate alongside each row. Alternative: window function AVG() OVER () is often cleaner.'
          }
        },
        {
          title: 'Derived Table (Subquery in FROM)',
          difficulty: 'medium',
          desc: 'Treat a subquery result as a temporary table',
          sql: `-- Average of department averages
SELECT AVG(dept_avg) AS avg_of_avgs
FROM (
  SELECT department,
         AVG(salary) AS dept_avg
  FROM employees
  GROUP BY department
) dept_stats;

-- This is NOT the same as AVG(salary)
-- because departments have different sizes`,
          tables: [
            {
              name: 'employees',
              columns: ['employee_id', 'name', 'department', 'salary'],
              rows: [
                [1, 'Alice', 'Eng', 95000],
                [2, 'Bob', 'Eng', 85000],
                [3, 'Carol', 'Eng', 90000],
                [4, 'Dave', 'Sales', 65000],
                [5, 'Eve', 'Sales', 70000]
              ]
            }
          ],
          whenToUse: {
            label: 'When to use',
            text: '"Average of averages", "aggregate of aggregates". Derived tables are like CTEs but inline. CTEs are more readable for complex cases.'
          }
        }
      ],
      practiceQuestions: [
        {
          title: 'Multi-Step Revenue Analysis',
          description: 'Using CTEs: (1) Calculate total revenue per customer, (2) Rank customers by revenue, (3) Return the top 3 customers with their rank and revenue.',
          hint: 'Chain two CTEs: first GROUP BY customer, then ROW_NUMBER() OVER ORDER BY revenue DESC',
          tables: [
            {
              name: 'purchases',
              columns: ['purchase_id', 'customer_id', 'amount', 'purchase_date'],
              rows: [
                [1, 'C1', 150, '2024-01-10'],
                [2, 'C2', 300, '2024-01-15'],
                [3, 'C1', 200, '2024-02-20'],
                [4, 'C3', 500, '2024-01-25'],
                [5, 'C4', 100, '2024-03-01'],
                [6, 'C2', 250, '2024-02-10'],
                [7, 'C3', 180, '2024-03-15'],
                [8, 'C5', 400, '2024-01-30']
              ]
            }
          ]
        },
        {
          title: 'Employees Above Department Average',
          description: 'Find all employees whose salary is above their own department\'s average salary. Show name, department, salary, and dept_avg. Try both correlated subquery and window function approaches.',
          hint: 'Correlated: WHERE salary > (SELECT AVG(salary) FROM emp WHERE dept = outer.dept). Window: AVG(salary) OVER (PARTITION BY dept)',
          tables: [
            {
              name: 'employees',
              columns: ['id', 'name', 'department', 'salary'],
              rows: [
                [1, 'Alice', 'Engineering', 95000],
                [2, 'Bob', 'Engineering', 72000],
                [3, 'Carol', 'Engineering', 88000],
                [4, 'Dave', 'Marketing', 65000],
                [5, 'Eve', 'Marketing', 78000],
                [6, 'Frank', 'Marketing', 62000]
              ]
            }
          ]
        },
        {
          title: 'Recursive Category Path',
          description: 'Given a categories table with parent_id, build the full path for each category (e.g., "Electronics > Phones > Smartphones"). Use a recursive CTE.',
          hint: 'Base: WHERE parent_id IS NULL. Recursive: JOIN categories ON parent_id = cte.id. Concatenate path.',
          tables: [
            {
              name: 'categories',
              columns: ['id', 'name', 'parent_id'],
              rows: [
                [1, 'Electronics', null],
                [2, 'Phones', 1],
                [3, 'Laptops', 1],
                [4, 'Smartphones', 2],
                [5, 'Feature Phones', 2],
                [6, 'Gaming Laptops', 3]
              ]
            }
          ]
        }
      ]
    },

    // ═══════════════════════════════════════
    // RANKING
    // ═══════════════════════════════════════
    {
      id: 'ranking',
      title: 'Ranking Patterns — Top-N, Deduplication, Filtering',
      icon: '🏆',
      iconBg: '#DBEAFE',
      subtitle: 'ROW_NUMBER, RANK, DENSE_RANK — know the difference cold',
      referenceTable: {
        title: 'RANK vs DENSE_RANK vs ROW_NUMBER — The Difference',
        columns: ['Function', 'Ties?', 'Gap after tie?', 'Use when'],
        rows: [
          ['ROW_NUMBER()', 'Arbitrary order for ties', 'No gap — always unique', 'Deduplication, picking exactly 1 row per group'],
          ['RANK()', 'Same rank for ties', 'Yes — 1,2,2,4,5', '"Get top 3, ties included" — leaves gaps'],
          ['DENSE_RANK()', 'Same rank for ties', 'No gap — 1,2,2,3,4', '"Top 3 distinct ranks" — salary tiers, leaderboards']
        ]
      },
      patterns: [
        {
          title: 'Top-N per Group (Most Asked Pattern)',
          difficulty: 'key',
          desc: 'ROW_NUMBER + CTE/subquery + WHERE rn ≤ N',
          sql: `-- Top 3 products per category by revenue
WITH ranked AS (
  SELECT category, product, revenue,
    ROW_NUMBER() OVER (
      PARTITION BY category
      ORDER BY revenue DESC
    ) AS rn
  FROM product_sales
)
SELECT category, product, revenue
FROM ranked
WHERE rn <= 3;`,
          tables: [
            {
              name: 'product_sales',
              columns: ['product', 'category', 'revenue'],
              rows: [
                ['Laptop', 'Tech', 5000],
                ['Phone', 'Tech', 3500],
                ['Tablet', 'Tech', 2800],
                ['Monitor', 'Tech', 1200],
                ['Desk', 'Office', 900],
                ['Chair', 'Office', 1500],
                ['Lamp', 'Office', 300],
                ['Pen Set', 'Office', 50]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"top 3 per", "best N per category", "highest X in each group", "most recent per user"'
          }
        },
        {
          title: 'Deduplication with ROW_NUMBER',
          difficulty: 'medium',
          desc: 'Keep only the "best" row per key',
          sql: `-- Keep latest record per customer
WITH deduped AS (
  SELECT *,
    ROW_NUMBER() OVER (
      PARTITION BY customer_id
      ORDER BY updated_at DESC
    ) AS rn
  FROM customer_records
)
SELECT * FROM deduped
WHERE rn = 1;`,
          tables: [
            {
              name: 'customer_records',
              columns: ['id', 'customer_id', 'email', 'updated_at'],
              rows: [
                [1, 'C1', 'alice@v1.com', '2024-01-01'],
                [2, 'C1', 'alice@v2.com', '2024-03-15'],
                [3, 'C2', 'bob@v1.com', '2024-02-01'],
                [4, 'C2', 'bob@v2.com', '2024-02-20'],
                [5, 'C2', 'bob@v3.com', '2024-04-10']
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"remove duplicates", "most recent record", "latest entry per X", "only keep one row per"'
          }
        },
        {
          title: 'Median / Percentile',
          difficulty: 'hard',
          desc: 'PERCENTILE_CONT — true statistical median',
          sql: `-- True median salary per department
SELECT department,
  PERCENTILE_CONT(0.5)
    WITHIN GROUP (ORDER BY salary)
    AS median_salary,
  PERCENTILE_CONT(0.25)
    WITHIN GROUP (ORDER BY salary)
    AS p25
FROM employees
GROUP BY department;`,
          tables: [
            {
              name: 'employees',
              columns: ['employee_id', 'name', 'department', 'salary'],
              rows: [
                [1, 'Alice', 'Eng', 120000],
                [2, 'Bob', 'Eng', 95000],
                [3, 'Carol', 'Eng', 88000],
                [4, 'Dave', 'Eng', 75000],
                [5, 'Eve', 'Sales', 78000],
                [6, 'Frank', 'Sales', 62000],
                [7, 'Grace', 'Sales', 55000]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"median", "p50", "25th percentile". Note: AVG ≠ median — use PERCENTILE_CONT for true middle value.'
          }
        },
        {
          title: 'Second Highest / Nth Value',
          difficulty: 'key',
          desc: 'Classic interview question — multiple approaches',
          sql: `-- Second highest salary (handles ties correctly)
WITH ranked AS (
  SELECT salary,
    DENSE_RANK() OVER
      (ORDER BY salary DESC) AS dr
  FROM employees
)
SELECT MAX(salary) FROM ranked
WHERE dr = 2;

-- If no 2nd distinct value, returns NULL`,
          tables: [
            {
              name: 'employees',
              columns: ['employee_id', 'name', 'salary'],
              rows: [
                [1, 'Alice', 120000],
                [2, 'Bob', 120000],
                [3, 'Carol', 95000],
                [4, 'Dave', 88000],
                [5, 'Eve', 75000]
              ]
            }
          ],
          whenToUse: {
            label: 'Tip',
            text: 'Use DENSE_RANK not ROW_NUMBER — if two people tie for 1st, ROW_NUMBER would pick one as "2nd" which is wrong.'
          }
        }
      ],
      practiceQuestions: [
        {
          title: 'Top Scorer per Game',
          description: 'Find the highest scoring player in each game. If there\'s a tie, include all tied players.',
          hint: 'Use RANK() not ROW_NUMBER() since we want ties included. PARTITION BY game_id.',
          tables: [
            {
              name: 'game_scores',
              columns: ['game_id', 'player_name', 'score'],
              rows: [
                ['G1', 'Alice', 25], ['G1', 'Bob', 25], ['G1', 'Carol', 18],
                ['G2', 'Alice', 30], ['G2', 'Bob', 22], ['G2', 'Dave', 28],
                ['G3', 'Carol', 35], ['G3', 'Dave', 35], ['G3', 'Eve', 20]
              ]
            }
          ]
        },
        {
          title: 'Latest Login per User',
          description: 'The logins table has duplicate entries. For each user, keep only their most recent login record.',
          hint: 'ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_time DESC) WHERE rn = 1',
          tables: [
            {
              name: 'logins',
              columns: ['login_id', 'user_id', 'login_time', 'device'],
              rows: [
                [1, 'U1', '2024-04-01 08:00', 'mobile'],
                [2, 'U1', '2024-04-02 09:30', 'desktop'],
                [3, 'U1', '2024-04-03 07:15', 'mobile'],
                [4, 'U2', '2024-04-01 10:00', 'desktop'],
                [5, 'U2', '2024-04-04 14:20', 'tablet'],
                [6, 'U3', '2024-04-02 11:45', 'mobile']
              ]
            }
          ]
        }
      ]
    },

    // ═══════════════════════════════════════
    // GAPS & ISLANDS
    // ═══════════════════════════════════════
    {
      id: 'gaps',
      title: 'Gaps & Islands / Consecutive Sequences',
      icon: '🏝️',
      iconBg: '#D1FAE5',
      subtitle: 'The hardest pattern — but once you see it, you\'ll recognize it everywhere',
      coreInsight: {
        label: 'The Core Insight',
        text: 'Islands trick: row_number() - dense_rank() = constant within a consecutive group. When you subtract a sequence number from a row number, consecutive rows get the same value. Group by that value to find your island.'
      },
      patterns: [
        {
          title: 'Consecutive Days / Streak Detection',
          difficulty: 'hard',
          desc: 'Find runs of consecutive dates/values',
          sql: `-- Find login streaks per user
WITH numbered AS (
  SELECT user_id, login_date,
    ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY login_date)
    - DENSE_RANK() OVER (
      PARTITION BY user_id
      ORDER BY login_date)
    AS grp
  FROM logins
)
SELECT user_id, grp,
  MIN(login_date) streak_start,
  MAX(login_date) streak_end,
  COUNT(*) streak_length
FROM numbered
GROUP BY user_id, grp
ORDER BY streak_length DESC;`,
          tables: [
            {
              name: 'logins',
              columns: ['user_id', 'login_date'],
              rows: [
                ['U1', '2024-01-01'], ['U1', '2024-01-02'], ['U1', '2024-01-03'],
                ['U1', '2024-01-06'], ['U1', '2024-01-07'],
                ['U2', '2024-01-01'], ['U2', '2024-01-03'], ['U2', '2024-01-04'],
                ['U2', '2024-01-05']
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"longest streak", "consecutive days active", "unbroken run of", "days in a row"'
          }
        },
        {
          title: 'Session Grouping (Time Gap Detection)',
          difficulty: 'hard',
          desc: 'Group events that are within X minutes of each other',
          sql: `-- Group events into sessions (30 min gap = new session)
WITH gaps AS (
  SELECT user_id, event_time,
    CASE WHEN event_time - LAG(event_time) OVER (
        PARTITION BY user_id ORDER BY event_time)
      > INTERVAL '30 minutes'
    THEN 1 ELSE 0 END AS new_session
  FROM events
),
sessions AS (
  SELECT *,
    SUM(new_session) OVER (
      PARTITION BY user_id
      ORDER BY event_time) AS session_id
  FROM gaps
)
SELECT user_id, session_id,
  MIN(event_time) session_start,
  MAX(event_time) session_end
FROM sessions GROUP BY 1,2;`,
          tables: [
            {
              name: 'events',
              columns: ['event_id', 'user_id', 'event_time', 'action'],
              rows: [
                [1, 'U1', '2024-01-01 10:00', 'page_view'],
                [2, 'U1', '2024-01-01 10:05', 'click'],
                [3, 'U1', '2024-01-01 10:20', 'page_view'],
                [4, 'U1', '2024-01-01 11:00', 'page_view'],
                [5, 'U1', '2024-01-01 11:10', 'purchase'],
                [6, 'U2', '2024-01-01 14:00', 'page_view'],
                [7, 'U2', '2024-01-01 14:45', 'click']
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"user sessions", "group events within N minutes", "activity window", "idle gap detection"'
          }
        },
        {
          title: 'Finding Missing Numbers in Sequence',
          difficulty: 'medium',
          desc: 'What IDs/dates are absent?',
          sql: `-- Find missing order IDs
WITH full_range AS (
  SELECT GENERATE_SERIES(
    (SELECT MIN(order_id) FROM orders),
    (SELECT MAX(order_id) FROM orders)
  ) AS id
)
SELECT fr.id AS missing_id
FROM full_range fr
LEFT JOIN orders o ON fr.id = o.order_id
WHERE o.order_id IS NULL;
-- MySQL: use a numbers table instead`,
          tables: [
            {
              name: 'orders',
              columns: ['order_id', 'customer', 'amount'],
              rows: [
                [1001, 'Alice', 250],
                [1002, 'Bob', 150],
                [1004, 'Carol', 300],
                [1005, 'Dave', 175],
                [1008, 'Eve', 420]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"missing IDs", "gaps in sequence", "which dates have no data", "find holes in the data"'
          }
        },
        {
          title: 'Slowly Changing Dimension — Date Ranges',
          difficulty: 'hard',
          desc: 'When did a value change? Build history ranges.',
          sql: `-- Build valid_from / valid_to from snapshots
SELECT employee_id, salary,
  change_date AS valid_from,
  LEAD(change_date) OVER (
    PARTITION BY employee_id
    ORDER BY change_date
  ) - INTERVAL '1 day' AS valid_to
FROM salary_history
ORDER BY employee_id, valid_from;
-- NULL valid_to = current record`,
          tables: [
            {
              name: 'salary_history',
              columns: ['id', 'employee_id', 'salary', 'change_date'],
              rows: [
                [1, 'E1', 60000, '2022-01-01'],
                [2, 'E1', 72000, '2023-01-01'],
                [3, 'E1', 85000, '2024-01-01'],
                [4, 'E2', 55000, '2022-06-01'],
                [5, 'E2', 65000, '2023-06-01']
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"historical record", "what was the value on date X", "version history", "type 2 SCD"'
          }
        }
      ],
      practiceQuestions: [
        {
          title: 'Longest Winning Streak',
          description: 'A team plays games and wins or loses. Find the longest consecutive winning streak.',
          hint: 'Use ROW_NUMBER() - ROW_NUMBER() trick on only winning games to group consecutive wins.',
          tables: [
            {
              name: 'game_results',
              columns: ['game_date', 'team', 'result'],
              rows: [
                ['2024-01-01', 'Tigers', 'W'], ['2024-01-02', 'Tigers', 'W'],
                ['2024-01-03', 'Tigers', 'L'], ['2024-01-04', 'Tigers', 'W'],
                ['2024-01-05', 'Tigers', 'W'], ['2024-01-06', 'Tigers', 'W'],
                ['2024-01-07', 'Tigers', 'L'], ['2024-01-08', 'Tigers', 'W']
              ]
            }
          ]
        },
        {
          title: 'Missing Dates in Attendance',
          description: 'Given an attendance log, find all dates in January 2024 where a specific student was absent (not in the table).',
          hint: 'Generate a date range, LEFT JOIN to attendance, filter WHERE attendance IS NULL.',
          tables: [
            {
              name: 'attendance',
              columns: ['student_id', 'attend_date'],
              rows: [
                ['S1', '2024-01-02'], ['S1', '2024-01-03'], ['S1', '2024-01-04'],
                ['S1', '2024-01-07'], ['S1', '2024-01-08'], ['S1', '2024-01-10']
              ]
            }
          ]
        }
      ]
    },

    // ═══════════════════════════════════════
    // STRING & DATE
    // ═══════════════════════════════════════
    {
      id: 'string',
      title: 'String, Date & NULL Manipulation',
      icon: '📅',
      iconBg: '#FEF3C7',
      subtitle: 'Functions every analyst must know cold',
      patterns: [
        {
          title: 'Date Truncation & Grouping',
          difficulty: 'easy',
          desc: 'Group by week/month/quarter/year',
          sql: `-- Revenue by month (PostgreSQL)
SELECT DATE_TRUNC('month', order_date) AS mo,
       SUM(amount) AS revenue
FROM orders
GROUP BY 1 ORDER BY 1;

-- MySQL equivalent
DATE_FORMAT(order_date, '%Y-%m')

-- Extract parts
EXTRACT(YEAR FROM date_col)
EXTRACT(DOW FROM date_col) -- day of week`,
          tables: [
            {
              name: 'orders',
              columns: ['order_id', 'order_date', 'amount'],
              rows: [
                [1, '2024-01-05', 120],
                [2, '2024-01-18', 250],
                [3, '2024-02-03', 180],
                [4, '2024-02-22', 300],
                [5, '2024-03-10', 150]
              ]
            }
          ],
          whenToUse: {
            label: 'Variants',
            text: 'DATE_TRUNC supports: \'day\', \'week\', \'month\', \'quarter\', \'year\'. EXTRACT for specific components.'
          }
        },
        {
          title: 'Date Arithmetic & Age Calculation',
          difficulty: 'easy',
          desc: 'Days between dates, add/subtract intervals',
          sql: `-- Days between (PostgreSQL)
order_date - shipped_date AS days_to_ship

-- MySQL
DATEDIFF(shipped_date, order_date)

-- Add intervals
order_date + INTERVAL '7 days'
DATEADD(DAY, 7, order_date) -- SQL Server

-- Age calculation
DATE_PART('year', AGE(birthdate)) AS age`,
          tables: [
            {
              name: 'shipments',
              columns: ['order_id', 'order_date', 'shipped_date'],
              rows: [
                [1, '2024-01-05', '2024-01-08'],
                [2, '2024-01-10', '2024-01-12'],
                [3, '2024-01-15', '2024-01-22'],
                [4, '2024-01-20', '2024-01-21']
              ]
            }
          ],
          whenToUse: {
            label: 'Tip',
            text: 'Know your database — date syntax varies most between PostgreSQL, MySQL, SQL Server, BigQuery.'
          }
        },
        {
          title: 'NULL Handling — COALESCE, NULLIF, CASE',
          difficulty: 'key',
          desc: 'NULLs propagate silently — always handle them',
          sql: `-- COALESCE: first non-NULL value
COALESCE(preferred_name, first_name, 'Unknown')

-- NULLIF: return NULL if two values equal
NULLIF(quantity, 0) -- avoids division by zero
revenue / NULLIF(units_sold, 0)

-- NULL in aggregates: ignored by SUM/AVG/COUNT
-- COUNT(*) counts all rows
-- COUNT(col) ignores NULLs in that column

-- NULL comparison: use IS NULL not = NULL
WHERE manager_id IS NULL -- correct
WHERE manager_id = NULL  -- WRONG, always false`,
          tables: [
            {
              name: 'contacts',
              columns: ['id', 'preferred_name', 'first_name', 'last_name', 'bonus'],
              rows: [
                [1, 'Al', 'Alice', 'Smith', 5000],
                [2, null, 'Bob', 'Jones', null],
                [3, null, null, 'Chen', 3000],
                [4, 'Dee', 'Diana', 'Park', null]
              ]
            }
          ],
          whenToUse: {
            label: 'Classic trap',
            text: 'NULL ≠ NULL. Never use = NULL. Division by zero → use NULLIF. Aggregates silently skip NULLs — watch AVG on sparse columns.'
          }
        },
        {
          title: 'String Functions',
          difficulty: 'easy',
          desc: 'LIKE, REGEXP, SPLIT, CONCAT patterns',
          sql: `-- Pattern matching
WHERE email LIKE '%@gmail.com'
WHERE name  ILIKE 'john%' -- case-insensitive

-- Extract domain from email
SPLIT_PART(email, '@', 2) AS domain -- PG
SUBSTRING_INDEX(email,'@',-1)       -- MySQL

-- Concatenate
first_name || ' ' || last_name  -- PG
CONCAT(first_name, ' ', last_name) -- universal

-- String length, trim, upper
LENGTH(col), TRIM(col), UPPER(col)`,
          tables: [
            {
              name: 'users',
              columns: ['id', 'first_name', 'last_name', 'email'],
              rows: [
                [1, 'Alice', 'Smith', 'alice@gmail.com'],
                [2, 'Bob', 'Jones', 'bob@yahoo.com'],
                [3, 'Carol', 'Chen', 'carol@gmail.com'],
                [4, 'John', 'Doe', 'john.doe@company.org']
              ]
            }
          ],
          whenToUse: {
            label: 'Tip',
            text: 'LIKE is slow on large tables without index. For regex-heavy work, confirm your DB supports REGEXP_REPLACE/REGEXP_MATCHES.'
          }
        },
        {
          title: 'Type Casting & Implicit Errors',
          difficulty: 'medium',
          desc: 'Prevent silent type mismatch bugs',
          sql: `-- Cast explicitly (CAST or ::)
CAST(price AS DECIMAL(10,2))
price::NUMERIC          -- PG shorthand

-- Integer division trap:
5 / 2 = 2              -- WRONG (integer division)
5.0 / 2 = 2.5          -- correct
CAST(5 AS FLOAT) / 2   -- safe cast

-- String to date
TO_DATE('2024-01-15', 'YYYY-MM-DD')
STR_TO_DATE('01/15/2024', '%m/%d/%Y') -- MySQL`,
          tables: [
            {
              name: 'products',
              columns: ['id', 'name', 'price_text', 'quantity'],
              rows: [
                [1, 'Widget', '29.99', 10],
                [2, 'Gadget', '49.50', 5],
                [3, 'Bolt', '1.25', 100]
              ]
            }
          ],
          whenToUse: {
            label: 'Classic trap',
            text: '5/2 = 2 in SQL (integer division). Always cast at least one operand to FLOAT/NUMERIC for division.'
          }
        },
        {
          title: 'CASE WHEN — Bucketing & Labeling',
          difficulty: 'easy',
          desc: 'Categorize continuous values, create flags',
          sql: `-- Age buckets from continuous value
SELECT customer_id,
  CASE
    WHEN age < 25  THEN 'Gen Z'
    WHEN age < 40  THEN 'Millennial'
    WHEN age < 56  THEN 'Gen X'
    ELSE               'Boomer+'
  END AS generation
FROM customers;
-- Use in GROUP BY for segmented aggregation`,
          tables: [
            {
              name: 'customers',
              columns: ['customer_id', 'name', 'age', 'total_spend'],
              rows: [
                [1, 'Alice', 22, 1500],
                [2, 'Bob', 35, 3200],
                [3, 'Carol', 48, 8700],
                [4, 'Dave', 19, 400],
                [5, 'Eve', 61, 12000]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"buckets", "segment by", "label based on value", "create tiers", "flag when condition"'
          }
        }
      ],
      practiceQuestions: [
        {
          title: 'Email Domain Analysis',
          description: 'Extract the domain from each user\'s email and count how many users belong to each domain. Sort by count descending.',
          hint: 'SPLIT_PART(email, \'@\', 2) or SUBSTRING_INDEX(email, \'@\', -1)',
          tables: [
            {
              name: 'users',
              columns: ['user_id', 'name', 'email'],
              rows: [
                [1, 'Alice', 'alice@gmail.com'],
                [2, 'Bob', 'bob@yahoo.com'],
                [3, 'Carol', 'carol@gmail.com'],
                [4, 'Dave', 'dave@outlook.com'],
                [5, 'Eve', 'eve@gmail.com'],
                [6, 'Frank', 'frank@yahoo.com']
              ]
            }
          ]
        },
        {
          title: 'Revenue by Quarter',
          description: 'Calculate total revenue per quarter (Q1-Q4) for 2024. Use DATE_TRUNC or EXTRACT to find the quarter.',
          hint: 'EXTRACT(QUARTER FROM order_date) or DATE_TRUNC(\'quarter\', order_date)',
          tables: [
            {
              name: 'orders',
              columns: ['order_id', 'order_date', 'amount'],
              rows: [
                [1, '2024-01-15', 500], [2, '2024-02-20', 750],
                [3, '2024-04-10', 300], [4, '2024-05-25', 900],
                [5, '2024-07-03', 1200], [6, '2024-10-18', 600],
                [7, '2024-11-22', 800], [8, '2024-12-30', 450]
              ]
            }
          ]
        }
      ]
    },

    // ═══════════════════════════════════════
    // INTERVIEW TIPS
    // ═══════════════════════════════════════
    {
      id: 'interview',
      title: 'Interview & OA Survival Guide',
      icon: '🎯',
      iconBg: '#FEE2E2',
      subtitle: 'What to say, what to check, what never to forget',
      tips: [
        {
          type: 'red',
          label: 'Top 5 Silent Killers (wrong answers that look right)',
          text: '1. <strong>NOT IN with NULLs</strong> — returns 0 rows silently. Always use NOT EXISTS.<br>2. <strong>COUNT(*) after a JOIN</strong> — inflated by 1-to-many. Use COUNT(DISTINCT id).<br>3. <strong>= NULL instead of IS NULL</strong> — always false, never matches anything.<br>4. <strong>Integer division</strong> — 5/2 = 2. Cast to FLOAT before dividing.<br>5. <strong>HAVING vs WHERE confusion</strong> — WHERE before GROUP BY, HAVING after.'
        },
        {
          type: 'purple',
          label: 'How to approach any SQL question in interview',
          text: '1. <strong>Read for keywords</strong>: "per group" → GROUP BY or PARTITION BY. "previous" → LAG. "rank" → ROW_NUMBER/RANK. "not in" → LEFT JOIN IS NULL or NOT EXISTS.<br>2. <strong>Think output first</strong>: What columns do you need? What\'s the grain (one row per what)?<br>3. <strong>Write skeleton</strong>: SELECT ... FROM ... JOIN ... WHERE ... GROUP BY ... HAVING ... ORDER BY<br>4. <strong>Add complexity last</strong>: Window functions, subqueries, CTEs wrap around a working core.'
        },
        {
          type: 'green',
          label: 'When to reach for each tool',
          text: '<strong>Window function</strong> when: you need both the aggregate AND the individual row (no GROUP BY collapse)<br><strong>GROUP BY</strong> when: you only need the aggregated result, not individual rows<br><strong>CTE</strong> when: same intermediate result used 2+ times, or you have 3+ logic steps<br><strong>Subquery</strong> when: quick one-off filter in WHERE/HAVING, or correlated lookup<br><strong>LEFT JOIN + IS NULL</strong> when: finding records with no match in another table'
        },
        {
          type: 'amber',
          label: 'SQL Execution Order — Know This to Avoid All Alias Errors',
          text: 'FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT<br><br>This is why: (1) you can\'t use a SELECT alias in WHERE (SELECT runs after WHERE), (2) you can\'t filter on aggregates in WHERE (use HAVING), (3) ORDER BY can reference SELECT aliases (it runs last).'
        }
      ],
      patterns: [
        {
          title: 'Cohort Retention Analysis',
          difficulty: 'hard',
          desc: 'Classic product analytics question',
          sql: `WITH cohorts AS (
  SELECT user_id,
    DATE_TRUNC('month', MIN(login_date))
      AS cohort_month
  FROM logins GROUP BY 1
),
activity AS (
  SELECT l.user_id,
    c.cohort_month,
    DATE_TRUNC('month', l.login_date) act_month,
    EXTRACT(MONTH FROM AGE(
      DATE_TRUNC('month', l.login_date),
      c.cohort_month)) period
  FROM logins l
  JOIN cohorts c USING (user_id)
)
SELECT cohort_month, period,
  COUNT(DISTINCT user_id) AS retained
FROM activity
GROUP BY 1,2
ORDER BY 1,2;`,
          tables: [
            {
              name: 'logins',
              columns: ['user_id', 'login_date'],
              rows: [
                ['U1', '2024-01-05'], ['U1', '2024-01-20'], ['U1', '2024-02-10'],
                ['U2', '2024-01-10'], ['U2', '2024-03-15'],
                ['U3', '2024-02-01'], ['U3', '2024-02-15'], ['U3', '2024-03-20'],
                ['U4', '2024-01-25'], ['U4', '2024-02-28'], ['U4', '2024-03-10']
              ]
            }
          ],
          whenToUse: {
            label: 'Shows up at',
            text: 'Google, Meta, Amazon, Uber, Airbnb — any company with user data. Practice until automatic.'
          }
        },
        {
          title: 'Year-over-Year / Period Comparison',
          difficulty: 'medium',
          desc: 'Compare same period across years',
          sql: `-- YoY revenue growth by month
WITH monthly AS (
  SELECT
    EXTRACT(YEAR FROM order_date) yr,
    EXTRACT(MONTH FROM order_date) mo,
    SUM(amount) revenue
  FROM orders GROUP BY 1,2
)
SELECT curr.yr, curr.mo,
  curr.revenue,
  prev.revenue prev_year,
  ROUND((curr.revenue - prev.revenue)
    / prev.revenue * 100, 1) pct_growth
FROM monthly curr
LEFT JOIN monthly prev
  ON curr.mo=prev.mo
 AND curr.yr=prev.yr+1;`,
          tables: [
            {
              name: 'orders',
              columns: ['order_id', 'order_date', 'amount'],
              rows: [
                [1, '2023-01-10', 5000], [2, '2023-01-25', 3000],
                [3, '2023-02-15', 4500], [4, '2024-01-08', 6000],
                [5, '2024-01-22', 4200], [6, '2024-02-12', 5100]
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"compare to same period last year", "YoY growth", "month vs prior month", "QoQ change"'
          }
        },
        {
          title: 'Funnel Analysis',
          difficulty: 'medium',
          desc: 'Conversion rate between ordered steps',
          sql: `SELECT
  COUNT(DISTINCT user_id) AS visited,
  COUNT(DISTINCT CASE WHEN
    event='signup' THEN user_id END)
    AS signed_up,
  COUNT(DISTINCT CASE WHEN
    event='purchase' THEN user_id END)
    AS purchased,
  ROUND(
    COUNT(DISTINCT CASE WHEN event='purchase'
    THEN user_id END) * 100.0 /
    COUNT(DISTINCT user_id), 1)
    AS overall_cvr
FROM events;`,
          tables: [
            {
              name: 'events',
              columns: ['event_id', 'user_id', 'event', 'event_time'],
              rows: [
                [1, 'U1', 'visit', '2024-01-01 10:00'],
                [2, 'U1', 'signup', '2024-01-01 10:05'],
                [3, 'U1', 'purchase', '2024-01-01 10:30'],
                [4, 'U2', 'visit', '2024-01-01 11:00'],
                [5, 'U2', 'signup', '2024-01-01 11:10'],
                [6, 'U3', 'visit', '2024-01-01 12:00'],
                [7, 'U4', 'visit', '2024-01-02 09:00'],
                [8, 'U4', 'signup', '2024-01-02 09:05'],
                [9, 'U4', 'purchase', '2024-01-02 09:40']
              ]
            }
          ],
          whenToUse: {
            label: 'Trigger phrase',
            text: '"conversion rate", "drop-off between steps", "funnel", "what % made it to checkout"'
          }
        }
      ],
      practiceQuestions: [
        {
          title: '30-Day Retention',
          description: 'For each user, determine if they returned within 30 days of their first action. Calculate the overall 30-day retention rate.',
          hint: 'CTE for first action per user (MIN), then check if any action exists within 30 days of first.',
          tables: [
            {
              name: 'user_actions',
              columns: ['action_id', 'user_id', 'action_date', 'action_type'],
              rows: [
                [1, 'U1', '2024-01-01', 'login'], [2, 'U1', '2024-01-15', 'purchase'],
                [3, 'U1', '2024-02-10', 'login'], [4, 'U2', '2024-01-05', 'login'],
                [5, 'U2', '2024-03-20', 'login'], [6, 'U3', '2024-01-10', 'login'],
                [7, 'U3', '2024-01-20', 'purchase'], [8, 'U4', '2024-01-15', 'login']
              ]
            }
          ]
        },
        {
          title: 'Simple Funnel',
          description: 'Calculate the conversion rate at each step: page_view → add_to_cart → checkout → purchase. Show count and % of initial page_views.',
          hint: 'COUNT(DISTINCT CASE WHEN event = "x" THEN user_id END)',
          tables: [
            {
              name: 'funnel_events',
              columns: ['event_id', 'user_id', 'event_name', 'timestamp'],
              rows: [
                [1, 'U1', 'page_view', '10:00'], [2, 'U1', 'add_to_cart', '10:05'],
                [3, 'U1', 'checkout', '10:10'], [4, 'U1', 'purchase', '10:15'],
                [5, 'U2', 'page_view', '11:00'], [6, 'U2', 'add_to_cart', '11:05'],
                [7, 'U3', 'page_view', '12:00'], [8, 'U4', 'page_view', '13:00'],
                [9, 'U4', 'add_to_cart', '13:05'], [10, 'U4', 'checkout', '13:10']
              ]
            }
          ]
        }
      ]
    }
  ]
};
