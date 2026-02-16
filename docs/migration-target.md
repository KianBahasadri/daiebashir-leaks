# Stage 2 Target Architecture

## Locked Version Matrix
- Node: `18.20.x` (LTS).
- pnpm: `10.28.2`.
- Next.js: `15.5.2`.
- React / React DOM: `18.2.0` / `18.2.0`.
- OpenNext CLI: `open-next@3.1.3`.
- OpenNext Cloudflare adapter: `@opennextjs/cloudflare@1.16.5`.
- Wrangler: `3.114.17` (run via `pnpm exec wrangler`).

## Architecture Decisions
- Replace deprecated `@cloudflare/next-on-pages` with OpenNext Cloudflare flow.
- Keep local app build as `next build` and add Cloudflare artifact build command using OpenNext.
- Standardize pnpm-first scripts (`pnpm exec ...`) to avoid global CLI dependency drift.
- Keep deployment target as Cloudflare Pages with artifact directory `./out`.

## Planned Command Path
1. `pnpm install --frozen-lockfile`
2. `pnpm run build`
3. `pnpm run build:pages` (OpenNext-backed)
4. `pnpm exec wrangler pages deploy ./out --project-name=daiebashir-leaks --branch=main`

## Rollback Strategy
- Create and push LKG tag before Stage 3 changes: `lkg/pre-opennext-YYYYMMDD`.
- If migration breaks build/deploy:
  1. `git checkout <lkg-tag>`
  2. `pnpm install --frozen-lockfile`
  3. `pnpm run build:pages`
  4. redeploy with `pnpm exec wrangler pages deploy ./out --project-name=daiebashir-leaks --branch=main`
- Post-rollback checks:
  - Homepage returns 200.
  - Main route content loads.
  - Non-existent route returns expected not-found response.

## Gate A Checklist (Must Pass Before Stage 3)
- [x] Target version matrix defined.
- [x] File-level migration map exists (`docs/migration-map.md`).
- [x] Rollback path defined with concrete commands.
- [x] Build/deploy command path defined for pnpm + Cloudflare.
