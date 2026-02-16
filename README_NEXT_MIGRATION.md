# Next.js + Cloudflare Migration Notes

This repository has been migrated from a single static `index.html` page to a Next.js App Router app, with Cloudflare deployment using the OpenNext Cloudflare adapter.

## Stack
- Next.js `15.5.2`
- React `18.2.0`
- pnpm `10.x`
- OpenNext Cloudflare adapter: `@opennextjs/cloudflare`

## Local Commands
- Install dependencies:
  - `pnpm install`
- Start local Next dev server:
  - `pnpm run dev`
- Build Next production output:
  - `pnpm run build`

## Cloudflare Build/Preview/Deploy
- Build Cloudflare worker/assets via OpenNext:
  - `pnpm run build:pages`
- Preview built output locally via Wrangler:
  - `pnpm run preview:pages`
- Deploy to Cloudflare:
  - `pnpm run deploy:pages`

## Required Cloudflare Setup
- Set `account_id` in `wrangler.toml`.
- Authenticate Wrangler locally or in CI.
- Keep secrets/tokens out of git.

## Notes
- Legacy source `index.html` is preserved for reference.
- Runtime parity is implemented through:
  - `app/components/LegacyShell.js`
  - `app/components/LegacyRuntime.js`
- Public media remains under `public/` and is referenced from the app shell.
