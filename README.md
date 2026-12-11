# Library Management System

NestJS + Prisma + PostgreSQL backend for a library book catalog, with JWT authentication and role-based access control.

## Setup

```bash
cd api
npm install
cp .env.example .env     # fill in DATABASE_URL and JWT_SECRET
npx prisma migrate dev --name init
npx prisma db seed       # 4 genres, 16 books, 2 demo users
npm run start:dev        # http://localhost:3000
```

Demo accounts created by the seed (password for both: `Password123!`):

| Email | Role |
|---|---|
| librarian@example.com | LIBRARIAN |
| patron@example.com | PATRON |

## API Endpoints

| Method | Route | Access | Notes |
|---|---|---|---|
| POST | /auth/register | public | Always creates a PATRON. Password hashed with bcrypt. |
| POST | /auth/login | public | Returns a JWT. Rate-limited to 5 attempts/minute. |
| GET | /users/profile | any logged-in user | Reads the user from `req.user`. |
| POST | /genres | LIBRARIAN | |
| GET | /genres | public | Includes book count per genre. |
| GET | /genres/:id | public | Includes the genre's books. |
| PATCH | /genres/:id | LIBRARIAN | |
| DELETE | /genres/:id | LIBRARIAN | 409 if the genre still has books. |
| GET | /books | public | Query: `genreId`, `search` (title/author), `page`, `limit` (max 100). |
| GET | /books/:id | public | |
| POST | /books | LIBRARIAN | |
| PATCH | /books/:id | LIBRARIAN | |
| DELETE | /books/:id | LIBRARIAN | |

Send the token as `Authorization: Bearer <token>`.

Example: `GET /books?genreId=1&search=le guin&page=1&limit=5` returns
`{ "data": [...], "meta": { "total", "page", "limit", "totalPages" } }`.

A ready-made Postman collection covering every endpoint is in `docs/postman_collection.json`.
Import it, run **Login (Librarian)** first (it saves the token automatically), then try the rest.

## Schema Decisions

**Why `Book` references `Genre` instead of embedding it.**
A genre is a shared entity, not a property owned by one book. Many books belong to
the same genre, so embedding it (e.g. a `genre` string or JSON blob on every book)
would duplicate that data across rows. Duplicated data drifts: renaming "Sci-Fi" to
"Science Fiction" would mean updating every book, and a typo on one row would silently
create a "different" genre. Referencing via `Book.genreId` with a `@relation` to
`Genre.id` gives us:

- **One source of truth:** rename or describe a genre once, and every book reflects it.
- **Integrity:** PostgreSQL enforces the foreign key, so a book can't point to a genre that doesn't exist.
- **Efficient queries:** "all books in a genre" and "how many books per genre" are indexed joins (`@@index([genreId])`), not string scans.
- **Room to grow:** genres can gain their own fields (description, etc.) without touching `Book`.

**Other decisions**

- `Role` is an enum (`PATRON`, `LIBRARIAN`) so invalid roles are impossible at the database level; it defaults to `PATRON` (least privilege).
- `Book.isbn` and `User.email` are `@unique` since they are natural identifiers.
- `User.password` stores only a bcrypt hash.
- `Review` (stretch) links `Book` and `User`, with `@@unique([bookId, userId])` so a patron can review a book only once. Reviews cascade-delete with their book or user.

## Auth Decisions

- **Hashing:** passwords are hashed with bcrypt (10 salt rounds) before being saved; the plain password is never stored or returned.
- **Self-registration cannot create librarians.** `/auth/register` ignores any `role` in the request and always creates a PATRON, otherwise anyone could make themselves a librarian. Librarians are created by the seed (or directly in the database).
- **Login errors are generic.** Wrong email and wrong password give the same 401 message so attackers can't discover which emails exist.
- **Guards:** `JwtAuthGuard` checks the token (signed with `JWT_SECRET`); `RolesGuard` then checks `req.user.role` against `@Roles(...)`. Missing/invalid token gives 401; wrong role gives 403.
- **Validation:** a global `ValidationPipe({ whitelist: true })` strips unknown fields, and every create/update DTO uses class-validator.

## Prisma vs. a document database

Modeling in Prisma pushed me to decide relationships up front. In a document database I might have nested the genre inside each book for convenience; with Prisma, the schema makes me treat it as its own table and the database enforces the link, trading some flexibility for consistency.
