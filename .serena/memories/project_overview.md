# priyam.dev

Personal site. Next.js 16 (App Router, static export), React 19, Tailwind CSS v4, TypeScript 7, pnpm. Target host: Cloudflare Workers static assets, which serve `out/`.

- `src/app/layout.tsx`: font, SEO defaults, pre-paint theme script.
- `src/app/page.tsx`: the home page. Hero, headline and About me are inline; styles in `page.module.css`.
- `src/app/privacy/page.tsx`: the privacy page. Update its text and date when the analytics or their cookies change.
- `src/app/_home/`: client components used only by the home page. DustType (tagline whose phrases turn to dust and retype; Escape or a click on the phrase stops it and the headline shimmer by setting `data-still` on `<html>`), PostLink (turns the page to dust, then opens the post).
- `src/app/not-found.tsx`, `sitemap.ts`, `robots.ts`, `rss.xml/route.ts` (feed of post titles and descriptions).
- `src/app/globals.css`: colour tokens with `light-dark()`, mapped to Tailwind in `@theme inline`.
- `src/components/`: shared only. Card (rounded card, dot grid, cursor light), ThemeToggle, Header (skip link, nav that follows the section on screen), Footer, SocialLinks.
- `src/lib/site.ts`: name, role, URL, description, email, social links. `src/lib/headline.ts`: typing and wave timings.
- `public/_headers`: security and cache headers on Cloudflare.
- `tests/site.spec.ts`: Playwright tests against the built site.

- `content/blog/<slug>/post.mdx`: posts with their pictures beside them, loaded by `src/lib/posts.ts` and shown at `/blogs/<slug>` by `src/app/blogs/[slug]/page.tsx`. Cards are on the home page; there is no `/blogs` index page.
- `src/mdx-components.tsx`: required by `@next/mdx`; gives links in posts the shared `link` style.