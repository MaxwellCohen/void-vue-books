# Void Vue Books

> `main` now builds for Cloudflare Workers (the Void default) and deploys with `void deploy`; see [Deploy](#deploy). Notes below about `target: "node"` and `npm start` describe the earlier local Node build.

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

## Deploy

`main` deploys to Cloudflare Workers at https://void-vue-books.to-email-max.workers.dev with
`void deploy` from `.github/workflows/void-deploy.yml` on every push. The workflow needs the
`CLOUDFLARE_API_TOKEN` and `POSTGRES_URL` secrets and the `CLOUDFLARE_ACCOUNT_ID` variable.
`POSTGRES_URL` is stored as a Worker secret; without it the app shows the preview catalog.
