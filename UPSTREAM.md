# Upstream

- Project: Hermes Studio / `hermes-web-ui` (now branded Ekko Studio)
- Upstream repository: <https://github.com/EKKOLearnAI/ekko-studio>
- Base npm package: `hermes-web-ui@0.6.41`
- Source commit: `7bcc39b3e4b2` (`chore: prepare 0.6.41 changelog (#2465)`, 2026-08-10)
- License: Business Source License 1.1 (BSL-1.1)
- Snapshot date: 2026-12-29

The upstream repository has no `v0.6.41` GitHub tag. `7bcc39b3e4b2` is the commit whose `package.json` is version `0.6.41`, immediately before the npm publish time (2026-08-10 08:40 UTC).

This repository is an independently maintained snapshot, not a fork with upstream history.

## Snapshot changes

Removed:

- `packages/desktop` (Electron desktop application)
- `packages/website` (marketing website)
- `packages/esp32-c3` (firmware)
- `tests/desktop`
- desktop/website/MCU/harness scripts and their root `package.json` scripts
- Docker files and upstream `.github` workflows
- upstream `README_zh.md` (replaced by the self-maintained README)

Kept:

- `packages/client` and `packages/server`
- `packages/ekko-agent` (compile-time dependency of `packages/server`)
- `packages/skills` (copied into `dist/skills` by the build script)
- `bin`, `scripts/build-server.mjs`, `docs/openapi.json`
- `docs/UPSTREAM_README.md` for reference

Metadata changes:

- root `package.json`: removed scripts for removed components, updated repository/homepage, added `NOTICE` to package `files`
- added self-maintained repository docs, CI, release script, and systemd template

No UI runtime/business logic was modified for this initial snapshot.
