# TaskFlow

A small task tracker: Spring Boot 3 + Kotlin API and a React 18 + TypeScript frontend.

## Run
Needs JDK 21, Maven 3.9+ and Node 20+. Use two terminals, each starting in the project root.

Backend (http://localhost:8080):

    cd backend
    mvn spring-boot:run

Frontend (http://localhost:5173):

    cd frontend
    npm ci
    npm run dev

Sample login (dev profile only): `demo@taskflow.dev` / `password123` (override with `SEED_PASSWORD`).

| Variable | Purpose | Default |
|---|---|---|
| `JWT_SECRET` | Signing key, 32+ bytes | random per start |
| `JWT_TTL` | Token lifetime | `PT2H` |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Database | in-memory H2 |
| `SPRING_PROFILES_ACTIVE` | Set to anything but `dev` to disable seeding | `dev` |

## Test
Backend, from the project root:

    cd backend
    mvn test

Frontend, from the project root:

    cd frontend
    npm test

GitHub Actions runs the build and tests on every push.

## Architecture
- Backend: controller → service → repository. Controllers speak DTOs only. Security is a stateless JWT filter. Errors share the shape `{status, message, fieldErrors}`.
- Frontend: `api/` (fetch wrapper and endpoints), `store/` (Redux), `components/`, `pages/`.
- State: Redux Toolkit. A slice (`store/authSlice.ts`) holds the session; RTK Query (`store/apiSlice.ts`) handles server data, with caching, loading and error states, and tag-based refetching after writes. It calls the `api/` layer, so components never make requests directly.

## Patterns
- **Strategy**: `query/TaskSorting.kt` (one ordering per sort key) and `query/TaskFilters.kt` (one predicate per filter).
- **Factory / mapper**: `mapper/Mappers.kt` is the only place entities become DTOs.
- **Repository**: Spring Data repositories with Specifications.

## Assumptions and trade-offs
- Another user's project or task returns 404, so the API does not reveal whether it exists.
- Added `GET /api/users` for the assignee picker. It exposes every user's name and email to any logged-in user; a real product would limit this to team members.
- A past due date is rejected on create but allowed on update, so overdue tasks stay editable.
- "Today" is the server's date; users in other time zones may see a difference around midnight.
- The board loads all pages of tasks. This is simple but will not scale to very large projects.
- The token is kept in `localStorage`: simple, but readable by scripts if there is an XSS bug. An httpOnly cookie plus CSRF protection would be safer.
- `ddl-auto: update` stands in for migrations. Only H2 is bundled; PostgreSQL needs its driver added.
- Status changes use a dropdown rather than drag-and-drop.
- No refresh tokens, login rate limiting, or concurrent-edit protection.

## Next steps
Flyway and PostgreSQL, Docker Compose, OpenAPI docs, project membership, activity log, tests for the pages and API client.

## AI assistance
The initial project was generated with Claude (Anthropic). I ran it locally and pushed it to GitHub.