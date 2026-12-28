# priyam.dev

Personal site: Next.js (App Router, static export), React, Tailwind CSS v4, TypeScript, pnpm. Deploys to Cloudflare Workers static assets.

## Rules

- Never commit or push unless asked.
- Commit messages follow Conventional Commits, plus a `post` type for blog content.
- Run `pnpm check`, then `pnpm test`, before calling work done.
- Use Serena for code navigation and edits. Its project config and memories are in `.serena/`.
- Use the latest version of every dependency.

## Conventions

- Server Components by default. Add `'use client'` only to the piece that needs the browser, never to a page.
- Used once with no browser code: write it in the page. Used once in the browser: its own file in a `_folder` next to the page. Used by two or more pages: `src/components/`.
- A component with its own CSS gets a folder holding both files. Use Tailwind first, and a CSS Module for animations and complex rules.
- Colours are `light-dark()` tokens in `src/app/globals.css`. Do not hard-code theme colours in components.
- Every animation needs a `prefers-reduced-motion` fallback that shows the final state.
- Icons come from `@remixicon/react`. Do not add SVG files for icons.
- Site details live in `src/lib/site.ts`.

## Gotchas

- The site is a static export: no redirects, headers, proxy or image optimization from Next.js. Headers live in `public/_headers`.
- `src/assets/avatar-*.webp` are made by hand from `avatar.png`. Remake every size when the portrait changes.
- `pnpm test` runs against `out/`, so build first.
- Keep `animation-timeline` in its own CSS rule: minifiers fold it into the shorthand, which browsers reject.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
