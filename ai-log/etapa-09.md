# Stage 9: AI log

## Tools
- Google Gemini

## Conversations
- https://share.gemini.google/yYwbRNO48399

## Key requests
I asked for help to understand how to structure a custom Node.js + Express backend (separating `app.js` from `server.js`, organizing REST routes, and configuring CORS) and how to connect the React frontend to the new API after removing `json-server`.

## What I learned / what did not work
- Separating `app.js` (middleware, routes, 404 handler, and centralized error handling) from `server.js` (binding the server to a port) keeps the backend modular and easier to maintain.
- Server-side validation in `validation.js` must mirror the allowed values from `frontend/src/constants.js` (`TIPURI`) and return HTTP `400` with `{ error: "..." }` when invalid data is sent.
- Without `cors({ origin: "http://localhost:5173" })` placed before the routes, the browser blocks cross-origin requests between port `5173` and port `3001`.
- After removing `json-server` from `frontend/package.json`, running `npm install` updates `package-lock.json` cleanly.