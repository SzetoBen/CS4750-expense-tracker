# Backend API

Run Node.js 20+ from backend: npm ci, configure .env using .env.example, then node server.js. Keep the existing AWS RDS CA bundle. Generate JWT_SECRET using node -e "console.log(require('crypto').randomBytes(32).toString('hex'))". Existing database schema and seed data are required. No new dependencies or migrations are introduced. Ensure User.email has a UNIQUE constraint.

Base URL: http://localhost:3000/api. Send JSON with Content-Type: application/json. For protected endpoints send Authorization: Bearer <token>. Signup creates a placeholder Account and User atomically; no real account numbers are collected. Seeded placeholder password hashes cannot log in.

| Method | Path | JSON fields / notes |
|---|---|---|
| GET | /health | Database connectivity |
| POST | /auth/signup | name, email, password |
| POST | /auth/login | email, password |
| GET | /auth/me | Current user |
| GET | /categories | Public lookup |
| GET | /merchants | Public lookup |
| POST | /merchants | name (protected; returns existing or creates new merchant) |
| GET | /payment-methods | Public lookup |
| GET | /expenses | Optional category_id, method_id, merchant_id, category, method, merchant (prefix), start_date, end_date, search, tag_id |
| GET | /expenses/:id | Single expense |
| POST | /expenses | amount, date, description (optional), category_id, method_id, merchant_id |
| PUT | /expenses/:id | Same fields as POST; full replacement |
| DELETE | /expenses/:id | Removes tag associations first |
| GET | /summary | Same filters as expenses; total, monthly, filtered and by_category |
| GET, POST | /budgets | POST: start_date, end_date, amount |
| GET, PUT, DELETE | /budgets/:id | PUT: same as POST |
| GET, POST | /recurring-expenses | POST: amount, next_date, description (optional), frequency |
| GET, PUT, DELETE | /recurring-expenses/:id | PUT: same as POST |
| GET, POST | /tags | POST: name |
| GET, PUT, DELETE | /tags/:id | PUT: name |
| GET, POST | /expenses/:id/tags | POST: tag_id |
| DELETE | /expenses/:id/tags/:tagId | Remove association |
| GET | /account | Current account metadata |

Dates use YYYY-MM-DD. Money is positive, up to 8 integer digits and 2 decimal digits; MySQL DECIMAL results may be strings. Dates returned by the existing driver may be ISO timestamps. Current-month totals use the database session date. List responses are arrays. POST returns 201, PUT 200, DELETE 204. Errors use JSON message with appropriate status. Recurring expenses are definitions only, not automatic scheduled transactions.

## Local smoke test (PowerShell)

Use a unique disposable email, against a development database only.

    $base = 'http://localhost:3000/api'
    Invoke-RestMethod "$base/health"
    $signup = Invoke-RestMethod "$base/auth/signup" -Method Post -ContentType 'application/json' -Body (@{name='API Test';email="test-$([guid]::NewGuid())@example.com";password='Example-test-password-123'} | ConvertTo-Json)
    $headers = @{Authorization="Bearer $($signup.token)"}
    Invoke-RestMethod "$base/auth/me" -Headers $headers
    Invoke-RestMethod "$base/categories"
    $expense = Invoke-RestMethod "$base/expenses" -Method Post -Headers $headers -ContentType 'application/json' -Body (@{amount='12.50';date='2026-12-01';description='Test expense';category_id=1;method_id=1;merchant_id=1} | ConvertTo-Json)
    Invoke-RestMethod "$base/expenses" -Headers $headers
    Invoke-RestMethod "$base/summary" -Headers $headers
    Invoke-RestMethod "$base/expenses/$($expense.expense_id)" -Method Delete -Headers $headers

Assumes seed lookup IDs exist. The test leaves a disposable user and account; remove them manually in a development database if desired.

Before merging, also test login with the new user, a wrong password, duplicate signup, invalid IDs and amounts, filters, budget/recurring/tag CRUD, tag deletion, and access to another user's expense or tag (must return 404). Requests without a token to protected routes must return 401. Do not test destructive operations against real users' records.

For public deployment use HTTPS, restricted RDS networking, login rate limiting, and a secure frontend token handling strategy. No live RDS tests have been run by the author of this change.
