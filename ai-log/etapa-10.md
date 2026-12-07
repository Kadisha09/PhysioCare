# Stage 10: AI log

## Tools
- Google Gemini

## Conversations
- https://share.gemini.google/xiTs4ftMdUCW

## Key requests
I asked for help configuring a `docker-compose.yml` file with MariaDB 11.4 and a `schema.sql` script with the `users`, `categorii`, and `sedinte` tables, connecting the Node.js/Express backend to MariaDB using `mysql2/promise` and `dotenv`, rewriting the CRUD routes with parameterized queries (`?`) and a `LEFT JOIN` on `categorii`, converting `SedintaForm.jsx` into a reusable component for both creating and editing sessions on the detail page, and troubleshooting the `useRoutes() may be used only in the context of a <Router> component` error in React.

## What I learned / what did not work
- Using `mysql2/promise` with parameterized queries (`?`) prevents SQL injection, while a `LEFT JOIN` between `sedinte` and `categorii` includes the category name in the API response even when `categorie_id` is `NULL`.
- MariaDB stores `BOOLEAN` columns as `0` or `1`, so mapping them with `Boolean(row.efectuata)` on the server keeps the JSON API consistent with the React frontend, and partial `PATCH` validation ensures only allowed fields are updated.
- Making `SedintaForm.jsx` reusable with props (`initial`, `categorii`, `onSubmit`, `arataStatus`) avoids duplicating form logic between the main list page and `SedintaDetaliuPage.jsx`.
- Wrapping `<App />` in `<BrowserRouter>` and importing `./index.css` in `src/main.jsx` resolved the router context error, and restarting the backend confirmed that changes persist inside the Docker MariaDB volume.