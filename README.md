# GraphQL Mastery: NestJS + React, from A to Z

A hands-on guide to GraphQL, plus the complete app it builds.

**📖 Read the guide:** https://gteckannur82.github.io/graphql-mastery/

## What's inside

| Folder | Contents |
| --- | --- |
| `index.html`, `chapters/`, `assets/` | The guide: 22 chapters with copy-paste code, exercises and quizzes |
| `server/` | Finished NestJS 12 GraphQL API (TypeORM + SQLite, JWT auth, DataLoader, subscriptions) |
| `client/` | Finished React 19 + Apollo Client 4 app (auth, pagination, live updates, codegen) |

You build **DevNotes**, a small multi-user blog, step by step. The `server/` and `client/` folders hold the end state, so you can compare your code against working code.

## Run the finished app

Requires Node.js 22 (or 20).

```bash
# terminal 1: API on http://localhost:3000/graphql
cd server
npm install
npm install-scripts approve better-sqlite3   # newer npm blocks native install scripts
npm rebuild better-sqlite3
cp .env.example .env                          # then set JWT_SECRET to a long random string
npm run start:dev

# terminal 2: React app on http://localhost:5173
cd client
npm install
npm run dev
```

Log in with the seeded accounts `ada@example.com` or `admin@example.com` (password `password123`).

## Tests

```bash
cd server && npm test && npm run test:e2e
cd client && npm test
```

## Stack

GraphQL · NestJS 12 · @nestjs/graphql 14 · Apollo Server 5 · TypeORM 1.x · graphql-ws · React 19 · React Router 8 · Apollo Client 4 · GraphQL Code Generator · Vite 8 · Vitest
