# priyam.dev

Personal site: Next.js (App Router, static export), React, Tailwind CSS v4, TypeScript, pnpm. Deploys to Cloudflare Workers static assets.

## Rules

- Never commit or push unless asked.
- Commit messages follow Conventional Commits, plus a `post` type for blog content.
- Run `pnpm check`, then `pnpm test`, before calling work done.
- Use Serena for code navigation and edits. Before writing code, read its `conventions_and_done` and `code_comments` memories, in `.serena/memories/`.
- Use the latest version of every dependency.

## Conventions

- Server Components by default. Add `'use client'` only to the piece that needs the browser, never to a page.
- Used once with no browser code: write it in the page. Used once in the browser: its own file in a `_folder` next to the page. Used by two or more pages: `src/components/`.
- A component with its own CSS gets a folder holding both files. Use Tailwind first, and a CSS Module for animations and complex rules.
- Colours are `light-dark()` tokens in `src/app/globals.css`. Do not hard-code theme colours in components. The site is dark unless the visitor picks light; it does not follow the system.
- Every animation needs a `prefers-reduced-motion` fallback that shows the final state.
- Icons come from `@remixicon/react`. Do not add SVG files for icons.
- Site details live in `src/lib/site.ts`.
- Each post is a folder, `content/blog/<slug>/`, served at `/blogs/<slug>`. It holds `post.mdx` and the post's pictures. The frontmatter needs `title`, `description` and `date`. There is no `/blogs` index page: the home page lists the posts.
- `post.mdx` exports its pictures: `cover` (1200 px) and `coverSmall` (960 px) for the card, `hero` (1536 px), `heroMedium` (1040 px) and `heroSmall` (800 px) for the top of the post, and `share` (1200 x 630, JPEG) for the link preview. All are optional. `heroAlt` in the frontmatter describes the hero and `share`, and the build fails without it when either exists.
- Headings, links and buttons that repeat across pages use the `heading`, `link` and `button` utilities in `globals.css`.
- The menu stays on screen only when there is room (`roomy`), and moves above the content when it needs more than one line (`narrow`). Both variants, and `--bar`, the height the menu covers, are in `globals.css`.
- Use a plain `<img>` with `width` and `height`. `next/image` cannot resize in a static export.

## Gotchas

- `worker/` runs only for `/api/*`, and `pnpm dev` does not run it: use `pnpm preview`. `cf`, the Cloudflare CLI, runs from `worker/`, because next to Next.js it takes over the build. Before deploying a new migration, run `pnpm --filter worker exec cf d1 migrations apply <database id> --dir migrations`.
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
