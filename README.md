# dsh-agent-games workspace

This repository keeps its independent Git history and intent map. The installable plugin is [packages/dsh-agent-games](packages/dsh-agent-games/README.md); the root is a private development workspace. Begin with [STATE](.intent/state/STATE.md) for effects, target prerequisites and data preservation. Agent Games uses native Host APIs and owns no Host patch.

Set `DSH_CHECKOUT`, `DSH_HOME` and `DSH_PROFILE` explicitly for profile operations. Build uses the selected checkout's prepared declarations and local development tools; prepare dependencies explicitly with `pnpm install --ignore-scripts`. The workspace disables automatic peer installation: Harness packages come from `DSH_CHECKOUT`, while local development tools and React are declared at the root. Commands do not install build dependencies automatically.

Harness **0.1.6-alpha.2** is the minimum target. Build that selected checkout first, including Host Remote declarations and Client declarations, then build this plugin. Build and installation check the peer versions in its source manifests; compilation also requires prepared declaration exports. Existing `lib/` files alone do not establish target compatibility or freshness. The browser manager registers on the native Plugins page through `plugins.bundle.config`.

| Entry from this root | Effect |
| --- | --- |
| `npm run build` | Build the child package; requires `DSH_CHECKOUT`. |
| `npm run typecheck` | Check the owning compiler programs; Agent Games builds Host exports before Client. |
| `npm run setup` | Check the selected profile. |
| `npm run setup -- --install` | Install `packages/dsh-agent-games/` through the selected Host CLI and verify profile resolution. |
| `npm run inspect` | Read dependency, lockfile, resolved path and Bundle state without changing the profile. |
| `npm run remove` | Check removal state. |
| `npm run remove -- --remove` | Remove the profile package; preserve game files and settings. |
| `npm test` | Build and check the published client artifact import surface when packaging changes. |

The root is not a plugin coordinate. Migrate existing root links with the setup transaction after preparing the child package; update external source/build aliases in their owning repositories. Package versions, npm identities, exports and feature data remain independent. No script restarts a service. Self-owned code is MIT.

The optional [Liars Bar helper](scripts/liars-bar.sh) runs with Bash and GNU `shuf`; use `bash scripts/liars-bar.sh deck 4` from this root. Its five operations are documented in the [complete game prompt](packages/dsh-agent-games/games/liars-bar.md). It is repository tooling, not a runtime prerequisite or a packaged game engine.
