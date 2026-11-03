# Course & Student Management API

A RESTful API built with Express.js for managing courses and students, including enrollment functionality.

## Project Structure

```
project/
├── app.js                    # Entry point — connects all modules, starts the server
├── .env                      # Environment variables (secrets) — NOT committed to git
├── .env.example              # Template showing which env vars are required (committed)
├── middleware/
│   └── auth.js               # Authentication middleware — validates the auth-key header
├── routes/
│   ├── courses.js            # Course route definitions
│   ├── students.js           # Student route definitions (includes nested enrollment routes)
│   └── enrollment.js         # Enrollment route definitions (course → students)
├── controllers/
│   ├── courses.js            # Request handling — extracts params/body, sends HTTP responses
│   ├── students.js           # Request handling for student endpoints
│   └── enrollment.js         # Request handling for enrollment endpoints
├── services/
│   ├── courses.js            # Business logic — CRUD operations for courses
│   ├── students.js           # Business logic — CRUD operations for students
│   └── enrollment.js         # Business logic — enroll/unenroll, queries
├── data/
│   ├── fileStore.js          # Generic JSON read/write helpers (fs.promises)
│   ├── courses.js            # Data layer — read/write courses
│   ├── students.js           # Data layer — read/write students
│   ├── courses.json          # Course data (persisted between restarts)
│   └── students.json         # Student data (persisted between restarts)
├── utils/
│   └── response.js           # Shared error response helper (500)
└── README.md
```

## Architecture

The project follows a layered architecture:

- **Routes** — Define endpoints and HTTP methods. Thin layer that delegates to controllers.
- **Controllers** — Extract request data, call service functions, return appropriate HTTP status codes.
- **Services** — Pure business logic. No `req`/`res` objects — receive plain data and return plain results. All functions are async and return a Promise.
- **Data** — JSON files on disk (`courses.json`, `students.json`) accessed asynchronously via `fs.promises`. Every file operation returns a Promise, so changes persist between server restarts. A missing or malformed file results in a `500` response — it does not crash the server.

## Authentication

All endpoints under `/courses` and `/students` require an `auth-key` header:

```
auth-key: <your-auth-key>
```

> **Note:** replace `<your-auth-key>` with the value of `AUTH_KEY` from your own `.env` file.

Requests without a valid key receive a `401 Unauthorized` response.

The key is **not hardcoded** — it is loaded from the `AUTH_KEY` environment variable (set in `.env`). See [Environment Variables](#environment-variables) below.

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- npm

### Installation

```bash
npm install
```

### Configure environment variables

1. Copy the template into a real `.env` file:

   ```bash
   cp .env.example .env
   ```

2. Open `.env` and fill in the values (this file is **not** committed to git, so your secrets stay private).

### Running the Server

```bash
node app.js
```

The server starts on `http://localhost:4000` (the port is read from `PORT` in `.env`, falling back to `3000` if unset).

## API Endpoints

### Public

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Server status (no auth required) |

### Courses

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/courses` | Get all courses |
| `GET` | `/courses/:id` | Get a single course |
| `POST` | `/courses` | Create a new course |
| `PUT` | `/courses/:id` | Full update of a course |
| `PATCH` | `/courses/:id` | Partial update of a course |
| `DELETE` | `/courses/:id` | Delete a course |
| `GET` | `/courses/:courseId/students` | Get all students enrolled in a course |

### Students

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/students` | Get all students |
| `GET` | `/students/:id` | Get a single student |
| `POST` | `/students` | Create a new student |
| `PUT` | `/students/:id` | Full update of a student |
| `PATCH` | `/students/:id` | Partial update of a student |
| `DELETE` | `/students/:id` | Delete a student |
| `POST` | `/students/:studentId/courses/:courseId` | Enroll a student in a course |
| `DELETE` | `/students/:studentId/courses/:courseId` | Cancel enrollment |
| `GET` | `/students/:studentId/courses` | Get all courses for a student |

## Examples

### Get all courses (with auth)

```bash
curl -H "auth-key: <your-auth-key>" http://localhost:4000/courses
```

### Create a course

```bash
curl -X POST \
  -H "Content-Type: application/json" \
  -H "auth-key: <your-auth-key>" \
  -d '{"name":"History","description":"World history overview"}' \
  http://localhost:4000/courses
```

### Enroll a student in a course

```bash
curl -X POST \
  -H "auth-key: <your-auth-key>" \
  http://localhost:4000/students/100000009/courses/14
```

## HTTP Status Codes Used

| Code | Meaning | When |
|------|---------|------|
| `200` | OK | Successful GET, PUT, PATCH, DELETE |
| `201` | Created | Successful POST (resource created) |
| `400` | Bad Request | Validation error |
| `401` | Unauthorized | Missing or invalid auth-key |
| `404` | Not Found | Resource does not exist |
| `409` | Conflict | Duplicate entry or already enrolled |
| `500` | Internal Server Error | Unexpected server error |

## Environment Variables

The app reads configuration from environment variables so that **secrets stay out of the code** and the same codebase can run in different environments (development, testing, production).

### Available variables

| Variable   | Required | Default | Description |
|------------|----------|---------|-------------|
| `PORT`     | No       | `3000`  | Port the server listens on |
| `AUTH_KEY` | Yes      | —       | Secret key required in the `auth-key` header |

### Where the values come from

1. **`.env`** — the file with the real values. It is listed in `.gitignore`, so it is **never committed** to git.
2. **`.env.example`** — a committed template (empty values) that tells other developers which variables exist and need to be filled in.

### How it works

- [app.js](app.js) loads the file at startup with `import 'dotenv/config'` (the `dotenv` package is already a dependency).
- Any code reads the value through `process.env.VARIABLE_NAME`, e.g. `process.env.PORT` or `process.env.AUTH_KEY`.

### Starting a fresh clone

```bash
npm install
cp .env.example .env   # then open .env and fill in real values
node app.js
```

> **Note:** environment variables are read once at startup. After editing `.env`, **restart the server** for changes to take effect.

## Chat Log

All prompts and answers from this development session are documented in:  
[צאט 5 - prompts and answers.txt](צאט%205%20-%20prompts%20and%20answers.txt)
