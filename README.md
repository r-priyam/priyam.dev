# priyam.dev

Personal site, built with Next.js and Tailwind CSS and served as static files from Cloudflare Workers.

## Setup

Requires Node 26 and pnpm 12.

```sh
pnpm install
pnpm dev
```

## Commands

| Command          | What it does                            |
| ---------------- | --------------------------------------- |
| `pnpm dev`       | Start the dev server                    |
| `pnpm build`     | Build to `out/`                         |
| `pnpm preview`   | Serve the built site as Cloudflare does |
| `pnpm format`    | Format with Oxfmt                       |
| `pnpm lint`      | Lint with Oxlint                        |
| `pnpm typecheck` | Generate route types and type-check     |
| `pnpm check`     | Format check, lint, types and build     |
| `pnpm test`      | Browser tests against the built site    |

The tests need a browser once: `pnpm exec playwright install --only-shell chromium`.

## Structure

- `src/app/`: pages, layout, sitemap and global styles
- `src/app/_home/`: parts used only by the home page
- `src/app/blogs/[slug]/`: the blog post page
- `src/app/privacy/`: the privacy page; update it when the analytics change
- `content/blog/`: one folder per post, with its text and pictures; `my-post/post.mdx` is `/blogs/my-post`
- `src/components/`: parts shared between pages
- `src/lib/posts.ts`: loads the posts for the home page, post pages, sitemap and RSS feed
- `src/lib/site.ts`: name, role, description, email and social links
- `public/_headers`: headers Cloudflare adds to responses
- `worker/`: counts the views of each post in a Cloudflare D1 database

## Commits

Commits follow [Conventional Commits](https://www.conventionalcommits.org), plus a `post` type for blog content. Lefthook checks them locally and CI checks the PR title.
