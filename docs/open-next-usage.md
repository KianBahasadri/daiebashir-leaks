# OpenNext usage (short runbook)

This document provides quick, reproducible commands to build and deploy the app to Cloudflare using the OpenNext Cloudflare adapter.

Prerequisites
- Node 18.x (LTS)
- pnpm installed

Commands

- Install dependencies:

  pnpm install

- Local dev (unchanged):

  pnpm run dev

- Build Cloudflare output:

  pnpm run build:pages

- Preview locally with Wrangler:

  pnpm run preview:pages

- Deploy (requires Cloudflare auth/config):

  pnpm run deploy:pages

Troubleshooting notes
- If `pnpm run build:pages` asks for missing OpenNext config, ensure `open-next.config.ts` exists at repo root.
- If `wrangler` auth fails in preview/deploy, run `pnpm exec wrangler login` first or use CI secrets.
