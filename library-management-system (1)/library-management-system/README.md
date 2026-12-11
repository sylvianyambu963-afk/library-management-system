# Library Management System

NestJS + Prisma + PostgreSQL backend for a library book catalog.

## Setup

```bash
cd api
npm install
cp .env.example .env        # then fill in your hosted PostgreSQL DATABASE_URL
npx prisma migrate dev --name init
npx prisma db seed          # inserts 4 genres and 16 books
```

Add this to `api/package.json` so `prisma db seed` works:

```json
"prisma": { "seed": "ts-node prisma/seed.ts" }
```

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
- `Review` (stretch) links `Book` and `User`, with `@@unique([bookId, userId])` so a patron can review a book only once. Reviews cascade-delete with their book or user.

## Prisma vs. a document database

Modeling in Prisma pushed me to decide relationships up front. In a document database I might have nested the genre inside each book for convenience; with Prisma, the schema makes me treat it as its own table and the database enforces the link, trading some flexibility for consistency.
