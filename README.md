# Void Vue Books

The Books demo (book list at `/`, detail at `/<id>`) ported to [Void](https://void.cloud) Pages
mode with the Vue adapter (`@void/vue`). Markup, styles, data layer and preview catalog come from
the `nuxt-books` port.

## Run

Requires Node 24.22+ (or 26.12+).

```sh
npm install
npm run dev            # http://localhost:4320
npm run build          # vite build -> dist/ssr (Node server) + dist/client
npm start              # node dist/ssr/index.js on PORT (default 4320)
```

`void.config.ts` sets `target: "node"`, so the build is a standalone Hono server using
`@hono/node-server`. `npm run preview` (`vite preview`) also serves the production build.

## Data

- `POSTGRES_URL` (or `DATABASE_URL`): Postgres connection string, queried with Drizzle + `postgres`.
- Unset: the server uses the built-in preview catalog (`src/features/book/data` plus generated books).
- `API_DELAY_MS` or `?delay=<ms>` adds an artificial loader delay (max 3s).

Copy `env.example` to `.env` and export the variables before `npm start`. (The example has no leading dot: Void 1.12.2 refuses to build while a `.env.example` file is in the project root, even on `target: "node"`.)

## Layout

- `pages/layout.vue`: sidebar, search header, global CSS (Tailwind v4 via `@tailwindcss/vite`).
- `pages/index.vue` + `index.server.ts`: loader reads the query string, returns a page of books and the total.
- `pages/[id].vue` + `[id].server.ts`: loader returns the book; missing ids render "Book not found" with HTTP 404.
- `pages/_not-found.vue`: unmatched URLs.
- `src/server/`: Drizzle schema, queries, preview catalog fallback (server-only, imported from loaders).
- Catalog filters live in the URL; components read `useRouter().query` and navigate with `router.visit()`.

## Feature tests (branch `feature-tests`)

`npm run test:features` builds, serves the production build and runs the Framework Compare
feature specs; see `feature-tests/README.md` and `feature-tests/results.json`.
