# Project Documentation

## Overview

This project is a complaint and suggestions portal for Murang'a University of Technology. It provides a React frontend and a lightweight Node/Express backend using SQLite for storage. The app supports anonymous and identified submissions, a tracking view, and local fallback when the backend is unavailable.

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express
- Database: SQLite (via `better-sqlite3`)
- Dev tools: `tsx` for running TypeScript server, `vite` for frontend dev server

## Project Structure

- `src/` - React source
  - `App.tsx` - main application and state management
  - `components/` - UI components (`ReportPoster`, `SubmissionForm`, `TrackingSection`)
  - `types.ts` - TypeScript types for complaints and updates
- `server.ts` - Express + SQLite backend API
- `complaints.db` - SQLite database file (created at runtime)
- `docs/PROJECT_DOCUMENTATION.md` - this file
- `.env.local` - local environment variables (ignored by git)
- `package.json` - scripts and dependency list

## Environment Variables

Create a `.env.local` in the project root (this file is ignored by git).

Example `.env.local`:

```
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

Notes:
- The current backend uses SQLite and does not require database credentials.
- `GEMINI_API_KEY` is used by other AI-related features in the project and should be kept private.

## Database Schema

The `complaints` table schema (created automatically on server start):

- `id` TEXT PRIMARY KEY
- `category` TEXT NOT NULL
- `title` TEXT NOT NULL
- `description` TEXT NOT NULL
- `isAnonymous` INTEGER NOT NULL
- `studentName` TEXT
- `studentId` TEXT
- `email` TEXT
- `phoneNumber` TEXT
- `createdAt` TEXT NOT NULL
- `referenceNumber` TEXT NOT NULL
- `status` TEXT NOT NULL
- `urgency` TEXT NOT NULL
- `updates` TEXT NOT NULL (JSON string)

## API Endpoints

- `GET /api/complaints`
  - Returns: JSON array of complaints (most recent first)

- `POST /api/complaints`
  - Body: complaint object matching `src/types.ts` `Complaint` interface
  - Behavior: server normalizes optional fields to `null` and stores `updates` as JSON text
  - Returns: `{ success: true, id: <id> }` on success

Example `POST` payload:

```json
{
  "id": "1634234234",
  "category": "academic",
  "title": "Example",
  "description": "Details",
  "isAnonymous": true,
  "createdAt": "2026-06-17 12:00",
  "referenceNumber": "MUT-2026-A123",
  "status": "Pending",
  "urgency": "medium",
  "updates": []
}
```

## Running Locally (Development)

1. Install dependencies:

```bash
npm install
```

2. Start the backend server (runs on port 3001):

```bash
npm run server
```

3. Start the frontend dev server (Vite, runs on port 3000):

```bash
npm run dev
```

4. Open the app in the browser:

```
http://localhost:3000
```

Notes:
- Vite is configured to proxy `/api` to `http://localhost:3001` so frontend code can use relative `/api` paths.

## Development Notes

- The React app stores complaint state in `localStorage` as a fallback. When the backend is unavailable, newly created tickets appear in the UI but are not persisted to `complaints.db` until a successful POST occurs.
- The server's POST handler ensures optional fields are supplied as `null` for SQLite binding.
- Use `npm run server` to run the backend via `tsx` which allows running `server.ts` directly.

## Troubleshooting

- EADDRINUSE on port 3001:
  - Another process is already listening on port 3001. Stop it or change the port in `server.ts` and `vite.config.ts` proxy target.

- Backend unreachable from frontend:
  - Ensure the backend is running (`npm run server`).
  - Confirm `GET http://localhost:3001/api/complaints` returns `200`.
  - Check Vite proxy in `vite.config.ts` is present and targets `http://localhost:3001`.

- SQLite insert errors for missing params:
  - The server now normalizes optional fields; if you see binding errors, ensure the request payload includes the required properties.

## Testing

- Manual: use `curl` or Postman to hit the API endpoints. Example:

```bash
curl http://localhost:3001/api/complaints
```

- Example POST test:

```bash
curl -X POST http://localhost:3001/api/complaints \
  -H 'Content-Type: application/json' \
  -d '{"id":"test-1","category":"suggestions","title":"Test","description":"Test","isAnonymous":true,"createdAt":"2026-06-17 12:00","referenceNumber":"TEST-1","status":"Pending","urgency":"low","updates":[]}'
```

## Next steps / Improvements

- Add automated migration/versioning for SQLite schema (e.g. using a migrations tool or simple version table).
- Add authentication for non-anonymous submissions or admin views.
- Add file attachment storage (local disk or cloud storage) and link attachments to complaints.
- Add retries/queueing on the frontend to persist local backlog when backend is offline.

## Contact / Maintainers

- Project author: (user workspace)

## License

Review project license in repository root (if any). If none, consider adding an appropriate open-source license.
