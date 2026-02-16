# Migrate Static Site to Next.js on Cloudflare

## Goal
Migrate the current single-page static site to a Next.js app (App Router) in-place, preserving the existing behavior and visual design while making it deployable on Cloudflare Pages. Ensure local development/build works and Cloudflare deployment configuration is included.

## Stages

### Stage 1: Baseline Audit
Inspect the current static project and capture all assets, page behavior, and route expectations so the migration reproduces the site faithfully.

#### mini-researcher
Map the current project structure, identify required static assets and interactive logic from the existing page, and report migration constraints.

### Stage 2: Scaffold Next.js + Cloudflare Foundation
Set up a Next.js project structure in the current repo with Cloudflare-compatible build/deploy configuration as the base for migration.

#### mini-implementer
Create Next.js app scaffolding, package scripts, and Cloudflare adapter/config files needed for Pages deployment.

### Stage 3: Port UI and Client Logic
Rebuild the existing static page inside Next.js while preserving the current look-and-feel and behavior, including audio/video and interactive verification flow.

#### mini-ui-builder
Port HTML/CSS into Next.js page/layout and ensure responsive rendering remains consistent with the original design.

#### mini-implementer
Move interactive JavaScript into client-side React/DOM logic, wire asset loading paths, and preserve runtime behavior.

### Stage 4: Validate Build and Runtime
Verify local development and production build output are correct and Cloudflare-ready.

#### mini-tester
Run install, lint/build checks, and report any issues with clear pass/fail evidence.

### Stage 5: Final Hardening and Documentation
Fix any issues found during validation and provide concise deployment/run instructions for Cloudflare Pages.

#### mini-implementer
Apply required fixes from test/build results and add/update docs for local run and Cloudflare deployment.
