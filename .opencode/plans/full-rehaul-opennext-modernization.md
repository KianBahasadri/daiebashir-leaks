# Full Next.js + Cloudflare Rehaul

## Goal
Modernize the project to a production-ready Next.js stack on Cloudflare using current supported tooling (OpenNext), keep the current user experience and behavior intact, and leave the repo with reliable pnpm workflows for local development, CI, and deployment.

## Global Guardrails
- No destructive git operations.
- Preserve existing UX/content unless explicitly approved for change.
- Prefer pnpm-native commands/scripts.

## Stage Gates
- Gate A: Stage 3 starts only after Stage 2 delivers and validates a target version matrix + file-level migration map.
- Gate B: Stage 7 starts only after Stage 5 passes artifact validation and build reproducibility.
- Gate C: Final release summary only after all blocking items are closed or explicitly accepted as deferred.

## Required Artifacts
- Baseline report (`reports/baseline.md` or equivalent note in summary).
- Target version matrix (Node/pnpm/Next/React/OpenNext/Wrangler).
- Parity evidence (desktop/mobile screenshots or equivalent checks).
- CI preflight table for env vars/secrets/placeholders.
- Rollback runbook with tested command path.

## Stages

### Stage 1: Baseline and Gap Audit
Capture the current technical baseline, identify deprecated or risky dependencies/configuration, and define migration deltas before making large changes.

#### mini-researcher
Audit package versions, Cloudflare adapter status, Next.js compatibility constraints, and repository structure; produce a precise gap report with required migrations.

#### mini-tester
Run baseline commands (install/build/pages build where possible), record current pass/fail state, and collect reproducible error output for each failing area.

#### Definition of Done
- Baseline commands and outputs captured.
- Deprecated/unsupported dependencies identified.
- Known blockers documented with repro steps.

### Stage 2: Target Architecture and Migration Map
Lock in a concrete target stack and exact file-level migration map so implementation is deterministic and parallelizable.

#### mini-researcher
Define target versions and architecture: Next.js/React pairing, OpenNext Cloudflare integration, pnpm scripts, deployment model, and rollback strategy.

#### mini-implementer
Translate the architecture into a file-by-file execution checklist covering config updates, script changes, and expected output artifacts.

#### Definition of Done
- Target version matrix explicitly defined: Node, pnpm, Next, React, OpenNext, Wrangler.
- Rollback strategy documented with concrete revert path.
- File-level implementation map completed and reviewable.

### Stage 3: Core Tooling Migration (Cloudflare + Next Runtime)
Replace deprecated Cloudflare Next integration with supported OpenNext flow and align framework/runtime versions to a compatible, secure baseline.

#### mini-implementer
Update dependencies, package scripts, and config files for OpenNext-based Cloudflare builds/deploys; remove deprecated adapter usage and invalid Next config flags.

#### mini-researcher
Cross-check implementation against current Cloudflare and OpenNext expectations; flag any mismatches in commands, output directories, or required env settings.

#### Definition of Done
- Deprecated adapter removed and OpenNext command path selected.
- Package/config updates align with target matrix.
- Stage 2 Gate A checklist marked passed before closing stage.

### Stage 4: Frontend Parity Hardening
Ensure the migrated Next app still looks and behaves like the legacy page, with no regressions in layout, media behavior, or interaction flow.

#### mini-ui-builder
Validate and adjust visual parity across desktop/mobile, preserving existing visual language and responsiveness without introducing design drift.

#### mini-implementer
Harden client runtime wiring (timers, event listeners, cleanup, modal focus handling, media/fullscreen flows) for Next lifecycle and strict mode behavior.

#### Parity Checklist
- Route parity: `/` renders full legacy experience.
- Visual parity: desktop (>=1280px) and mobile (<=430px) checked.
- Interaction parity: wizard steps, modal controls, glitch behavior, payoff flow.
- Media parity: audio/video source loading and play/pause flow.
- Accessibility parity: focus trap and Escape close behavior.

#### Definition of Done
- Parity checklist completed with evidence notes.
- No regression bugs marked blocking for core flow.

### Stage 5: Build, Bundle, and Cloudflare Artifact Validation
Prove the new stack is buildable and generates deployable Cloudflare artifacts from clean pnpm commands.

#### mini-tester
Run full verification matrix: `pnpm install`, `pnpm build`, adapter build command, and artifact checks; capture all warnings/errors with actionable notes.

#### mini-implementer
Fix build-time/runtime issues uncovered by testing, including script incompatibilities, config mismatches, and version-related breakage.

#### Definition of Done
- `pnpm build` passes.
- Cloudflare artifact build passes and emits expected worker/output artifacts.
- Warnings triaged into fixed vs accepted (with rationale).

### Stage 6: Quality and Guardrails Upgrade
Add maintainability guardrails to reduce future drift and breakage while keeping migration risk controlled.

#### mini-implementer
Add or refine linting/formatting/type-check guardrails in a minimally disruptive way (without broad stylistic churn), and ensure scripts are pnpm-native.

#### mini-tester
Execute quality scripts and report any newly surfaced issues, including whether they are blocking or deferred with rationale.

#### Definition of Done
- Quality scripts are runnable via pnpm.
- New findings classified as blocking/deferred with owners.

### Stage 7: CI/CD and Deployment Readiness
Make the repository ready for repeatable remote validation and deployment, not just local success.

#### mini-implementer
Set up or update CI workflow(s) to run install/build/cloudflare artifact checks; align deploy commands with OpenNext output and Cloudflare expectations.

#### mini-researcher
Review CI/deploy assumptions (secrets, environment variables, account/project placeholders) and produce a pre-flight deployment checklist.

#### Deployment Preflight Table (Required)
- `CLOUDFLARE_ACCOUNT_ID` (owner, source, set location).
- `CLOUDFLARE_API_TOKEN` (scopes, storage location).
- Cloudflare Pages/Workers project name and branch policy.
- Any additional env vars required by runtime/build.

#### Definition of Done
- CI workflow validates install/build/artifacts.
- Stage 5 Gate B passed before deployment readiness sign-off.
- Preflight table completed with no unknown required values.

### Stage 8: Documentation and Operator Hand-off
Leave clear, accurate docs so the migration can be operated by anyone on the team without tribal knowledge.

#### mini-implementer
Update migration and operational docs with exact pnpm commands, env requirements, deploy steps, troubleshooting notes, and rollback guidance.

#### mini-researcher
Review docs for clarity, consistency, and correctness against actual implementation/output.

#### Definition of Done
- Local dev, build, artifact, and deploy commands documented and verified.
- Troubleshooting and rollback sections present and actionable.

### Stage 9: Final Verification and Release Summary
Run an end-to-end final pass and package a concise release summary with open items and recommended immediate follow-ups.

#### mini-tester
Perform final smoke verification on local build and generated deploy artifacts; confirm acceptance criteria status item-by-item.

#### mini-implementer
Address any last-mile defects and produce the final change log, verified commands, known limitations, and next-step recommendations.

#### Definition of Done
- Final smoke checks pass.
- Release summary includes: changed files, verified commands, open items.
- Rollback Runbook included:
  - last known good commit/artifact reference,
  - command path to revert deployment,
  - post-rollback validation checklist.
