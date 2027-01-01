# Irfanul Amin Maruf — Portfolio

Personal portfolio: a short intro, experience, selected projects, the tools I use, a live GitHub contribution graph with a bug that eats it, and `/play`, a maze game called Bug Hunt.

## Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** plain CSS in `app/globals.css`
- **Motion and drawing:** CSS, canvas and `requestAnimationFrame`, no libraries
- **Package manager:** pnpm

## Getting started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command          | What it does                  |
| ---------------- | ----------------------------- |
| `pnpm dev`       | Start the dev server          |
| `pnpm build`     | Production build              |
| `pnpm start`     | Serve the production build    |
| `pnpm lint`      | Run ESLint                    |
| `pnpm typecheck` | Run the TypeScript compiler   |
| `pnpm check`     | Lint and typecheck together   |

## Project structure

```
content.ts          Every text and link on the site
app/
  page.tsx          Home page
  play/             Bug Hunt
  globals.css       All styles
components/         One file per section, plus the parts that move
  previews/         The drawn project previews
lib/
  bug-hunt/         The room, the drawing, the game and the night film
  github.ts         Contribution data (revalidated hourly)
public/
  fonts/ images/
```

## Editing content

All texts and links live in `content.ts`. A new project also needs a drawn preview in `components/previews/`, and a new tool needs an icon in `components/tool-icons.tsx`.

Bug Hunt shares its quickest times between all players. `app/api/records` keeps them in Upstash Redis and needs `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Without them the game uses the records in the browser, in `localStorage` under `bug-hunt-records`.

## Deployment

Deployed on [Vercel](https://vercel.com). Pushing to `main` triggers a build.
