# LinkVault

I built LinkVault as a secure link-sharing application where users can upload either text or a file, generate a private link, and let others access content only through that link.

## Setup instructions

### Prerequisites

- Node.js
- npm
- A MongoDB connection string (Atlas)

### Install dependencies

From project root:

```bash
npm install
```

### Configure environment

I used backend environment variables from:

- `/Users/rounakneogy/Desktop/Project/backend/.env.example`

Create runtime env file:

```bash
cp backend/.env.example backend/.env
```

Then I update:
- `MONGODB_URI`


### Run the app

From project root:

```bash
npm start
```

This starts frontend and backend together.

### Frontend API routing in development

In my current setup, Vite proxies only:

- `/api/*` -> `http://localhost:3001`

File:

- `/Users/rounakneogy/Desktop/Project/frontend/vite.config.js`

I didn't **not** proxy `/v/*` in Vite, because `/v/:publicId` is a frontend route and should render React UI first.

## API overview

Base backend URL (local):

- `http://localhost:3001`

### Auth

- `POST /api/auth/register`
  - Body: `{ email, password }`
  - Response: `{ token, user }`

- `POST /api/auth/login`
  - Body: `{ email, password }`
  - Response: `{ token, user }`

### Uploads

- `POST /api/uploads`
  - Accepts JSON (text) or multipart (file)
  - Optional auth token (anonymous upload is allowed)
  - Supports options: `expiresAt`, `password`, `oneTime`, `maxViews`
  - Response: `{ publicId, link, expiresAt }`

- `GET /api/uploads/mine` (auth required)
  - Returns current user-owned uploads

- `DELETE /api/uploads/:publicId` (auth required)
  - Deletes owned content (manual delete)

### Retrieval

- `GET /v/:publicId`
  - Returns text payload or file metadata
  - Handles expiry/password/view-limit checks

- `GET /v/:publicId/download`
  - Streams file for valid/authorized requests

### Background lifecycle

- Expiry scheduler runs every minute.
- Expired content is marked and cleanup jobs are enqueued.
- Cleanup worker removes file (if present) and DB record.

### Model definitions

I documented database schema/model definitions in:

- `/Users/rounakneogy/Desktop/Project/DATABASE_SCHEMA.md`

## Design decisions

1. I used link-based access with hard-to-guess `publicId` values so content is never publicly listed.
2. I kept upload auth optional to keep base flow simple, but I enforce auth + ownership checks for user-scoped actions (`mine`, delete).
3. I separated upload persistence and cleanup using internal background workers to keep API handlers lean.
4. Applied strict validation for:
   - exactly one of text/file
   - expiry validity
   - file size/type/extension
   - view constraints (`oneTime`, `maxViews`)
5. I added lightweight security hardening:
   - CORS allowlist via `CORS_ORIGINS`
   - security headers middleware
   - in-memory rate limiting for auth/uploads/retrieval
6. Designed the frontend around a themed but functional flow (upload, success, retrieval, expired) while preserving secure backend constraints.

## Assumptions and limitations

### Assumptions

- Assumed MongoDB is reachable from the backend runtime.
- Assume a single backend process in development.
- Assume moderate traffic volume (not high-scale distributed load).

### Limitations

- The queue is in-memory, so queued jobs are not durable across backend restarts.
- Rate limiting is in-memory (not shared across multiple server instances).
- I use a custom signed token utility, not a full JWT/OAuth ecosystem.
- I have not implemented email verification, password reset, or advanced account recovery.
- I have not added malware scanning for uploaded files.
- Automated test coverage is still limited.
