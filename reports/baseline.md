# Baseline and Gap Audit

## Current Stack Matrix
- Node: runtime present (verified during prior runs).
- pnpm: 10.28.2.
- Next.js: 15.5.2.
- React / React DOM: 18.2.0 / 18.2.0.
- Cloudflare adapter: `@cloudflare/next-on-pages` 1.13.16 (deprecated).
- Wrangler: 3.114.17 via `pnpm exec wrangler`.

## Baseline Command Results

### `pnpm install`
- Status: pass (exit 0).
- Key notes: lockfile up to date.
- Warnings: ignored build scripts for some deps (`esbuild`, `sharp`).

### `pnpm build`
- Status: pass (exit 0).
- Key notes: Next build completes; static pages generated for `/` and `/_not-found`.

### `pnpm run build:pages`
- Status: pass (exit 0).
- Key notes: `next build` passes, then `@cloudflare/next-on-pages` runs and generates worker output under `.vercel/output/static/_worker.js/`.
- Warnings: local build is not running on Vercel; environment variable notice.

### `wrangler --version`
- Status: fail (exit 127).
- Error: global `wrangler` not found on PATH.

### `pnpm exec wrangler --version`
- Status: pass (exit 0).
- Output: `3.114.17`.

## Deprecated / Risky Items
- `@cloudflare/next-on-pages` is deprecated and recommends OpenNext.
- Current deploy scripts still target `next-on-pages` flow, not OpenNext flow.
- `wrangler` only guaranteed via `pnpm exec`; global install is absent.

## Repo Build/Deploy Path Map
- Source app: `app/`.
- Build output: `.next/` from `next build`.
- Adapter output today: `.vercel/output/static/_worker.js/` from `build:pages`.
- Deployment script: `deploy:pages` in `package.json`.
- Cloudflare config placeholder: `wrangler.toml`.

## Gap List (Issue -> Impact -> Required Action)
1. Deprecated adapter -> future fragility and stale guidance -> migrate from `@cloudflare/next-on-pages` to OpenNext Cloudflare adapter.
2. Script path tied to old adapter -> inconsistent future deploy flow -> replace build/deploy scripts with OpenNext-native commands.
3. Config drift risk -> potential runtime/deploy mismatch -> align Wrangler/OpenNext config and document required env vars.
4. No global wrangler -> local command confusion -> standardize on `pnpm exec wrangler` in scripts/docs.

## Stage 1 Gate Status
- Baseline outputs captured: pass.
- Deprecated/risky dependencies identified: pass.
- Blockers documented with repro commands and observed errors: pass.
