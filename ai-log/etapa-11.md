# Stage 11: AI log

## Tools
- Google Gemini

## Conversations
https://share.gemini.google/HnFtdOG5ZOKJ

## Key requests
I asked for help to understand how to implement JWT authentication in the Node.js + Express + MariaDB backend (password hashing with `bcryptjs`, `/auth/register`, `/auth/login`, `/auth/me`, and enforcing per-user ownership on `sedinte`), how to validate `JWT_SECRET` at server startup, and how to persist the session in React using `AuthContext` and `ProtectedRoute`.

## What I learned / what did not work
- Passwords must never be stored in plain text or returned in API responses; hashing them with `bcryptjs` and comparing via `bcrypt.compare` keeps user credentials safe, while returning the same generic error message prevents email enumeration.
- Validating `JWT_SECRET` (minimum 32 characters) in `server.js` before starting the server avoids runtime signing errors if `.env` is missing or misconfigured.
- Enforcing ownership on `/sedinte` requires reading `user_id` exclusively from `req.user.id` (decoded by the `requireAuth` middleware from the `Authorization: Bearer` token) rather than trusting `req.body`, and filtering `SELECT`, `PATCH`, and `DELETE` queries by `user_id = ?`.
- After updating `schema.sql` with the `users` table and the `user_id` foreign key, the MariaDB Docker volume had to be recreated (`docker compose down -v` and `docker compose up -d`) so the init script would apply the new tables and demo accounts (`ana@physiocare.local` and `bogdan@physiocare.local`).
- Storing the JWT in `localStorage` and verifying it on mount via `GET /auth/me` inside `AuthContext` preserves the logged-in state across page refreshes while redirecting unauthenticated users through `ProtectedRoute`.