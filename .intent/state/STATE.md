# DSH Agent Games

Status: draft product map for independent Agent Games retained while `super-injector` retires. The quick Who Is the Undercover prompt is user-selected; additional game prompts are user-authorized. Earlier records report an installed alpha.2 candidate; its current deployment and semantic acceptance are not established here.

## Product direction

Keep reusable game instructions outside ordinary model context, let the model or user select and edit them on demand, and preserve user-authored games across Harness migrations. Agent Games owns the game catalog and management experience, not the rooms or runtime state a selected game may use.

## Required capabilities and verification

- The plugin can be installed and removed through ordinary profile composition without `super-injector`.
- The shipped catalog contains exactly one Who Is the Undercover entry: `undercover`, displayed as `谁是卧底`. Its complete [undercover.md](../../packages/dsh-agent-games/games/undercover.md) prompt is the user-selected optimized quick mode; preserve the full instructions, not only a rules summary. Historical `undercover-notool` content is not restored as a second game.
- The Undercover prompt keeps player memory inside each player's continuable thread. Post-game retelling publicly relays each player's own reflection to the others; the host does not maintain or return player impressions. The host corrects objective errors about roles, outcomes and other authoritative game facts without replacing a player's subjective memory or assigning a team result to one person.
- Additional user-requested games coexist with `undercover`. The [goofspiel](../../packages/dsh-agent-games/games/goofspiel.md) entry, displayed as `暗拍夺宝`, supplies player rules and hosting instructions for a two-player simultaneous-bid match; game adjudication remains outside the catalog plugin.
- The [liars-bar](../../packages/dsh-agent-games/games/liars-bar.md) entry, displayed as `骗子酒馆`, preserves its complete left-revolver hidden-card prompt as user content. It supports two to four independent players, explicit turn calling, private cards and reasoning, public played-card counts and behavior, challenges, per-player revolver state, round-to-round public-event synchronization and continued player memory. Its optional bookkeeping script assists random dealing and adjudication but is not required to run the game.
- No game prompt enters normal context merely because the plugin is installed. The model retrieves a game's complete rules only through an explicit catalog operation.
- The model-facing `agentgame_game` capability lists and reads games and can create, update or remove an entry through id, display name, dependency metadata and Markdown rules without requiring the model to edit front matter directly.
- Model operations, browser operations and settings use one live catalog authority. A change through one surface becomes visible through the others without maintaining a second browser copy.
- The native Plugins page shows a compact Agent Games entry on the installed bundle's page that opens the full game manager. The manager can choose the game directory, browse game cards, create and delete games, edit name/dependencies/Markdown rules, and switch between source and rendered preview.
- The manager compares each game's declared plugin dependencies with the deployed plugin inventory. Missing dependencies are advisory warnings: the catalog and editor continue to work.
- The user's game files, including the complete quick Who Is the Undercover prompt, survive Harness and plugin migration without silent replacement, restoration, deletion or format conversion.
- Shared-room availability may enrich a game, but its absence does not erase the game catalog. Either plugin can be installed without the other.
- Retiring `super-injector` does not remove or duplicate Agent Games.

Relevant verification cold-loads the real Plugins page, opens the manager, reads the single Who Is the Undercover entry, edits and restores a disposable game through both model and browser surfaces, checks dependency warnings, and confirms normal sessions do not receive game rules before explicit selection.

## Installation and maintenance map

Harness 0.1.6-alpha.2 is the minimum implementation target; later versions must provide compatible native APIs. The target revision in `STATE.json.resources` is source compatibility evidence, not proof of the present deployment. No realization lock is selected. Start here for current effects and operations; selected LOGs explain consequential choices, and any historical LOCK is optional recovery evidence.

### Sources, ownership and data

`packages/dsh-agent-games/src/index.ts` registers `agentgame_game` and the `agent-games` settings namespace; `packages/dsh-agent-games/src/catalog.ts` serializes CRUD and directory switching over `packages/dsh-agent-games/src/store.ts`. `packages/dsh-agent-games/src/rpc.ts` and `packages/dsh-agent-games/src/client/` connect the same catalog to the browser. `gamesDir` is an absolute path, defaults to this package’s `packages/dsh-agent-games/games/` when described from the repository root, and may be changed through live Host settings. The package has no Host patch. `package.json` declares the Bundle, browser injections and `./client` export.

The [manifest](../../packages/dsh-agent-games/package.json), [Bundle patch](../../packages/dsh-agent-games/cordis.patch.yml) and [build script](../../scripts/build.mjs) own the current executable paths. Read the selected Harness checkout’s `apps/cli/reference/README.md` for profile composition and `docs/development.md` for its build prerequisites. Build against the same checkout that will run the profile, with its dependencies and required peer artifacts ready. Build scripts create local dependency links and `lib/`; these are replaceable outputs, unlike runtime data.

The browser uses the Host's `plugins.bundle.config` slot, keyed by `@dsh-external/dsh-agent-games`. It contributes one configuration entry to its installed bundle page, with localized UI copy, and uses native `settingsScope` and Connection RPC. No Settings-page compatibility slot or Host patch is required. The optional [Liars Bar helper](../../scripts/liars-bar.sh) is repository tooling requiring Bash and GNU `shuf`; it is preserved independently of the packaged Markdown catalog and is not required for gameplay.

### Build, compose and remove

The repository root is a private development workspace; `packages/dsh-agent-games/` is the sole installable package. The npm name, package version, Bundle identity and public exports remain independent of other repositories. Source, build configs, tests, resources and output belong to that package; `.intent/`, Agent guidance and operation scripts stay at the repository root. There is no runtime forwarding package at the root. Self-owned code uses MIT; Host patch excerpts retain their upstream license where present.

Run the following from this repository root, with absolute paths for the selected Harness checkout and Home and one explicit profile name:

```sh
export DSH_CHECKOUT=/absolute/harness
export DSH_HOME=/absolute/home
export DSH_PROFILE=web
npm run build
npm run setup
npm run setup -- --install
npm run inspect
npm run remove
npm run remove -- --remove
```

`setup` and `remove` default to checks; only `--install` and `--remove` write. `inspect` reads the profile manifest, lockfile and resolved package without initializing the profile or reconciling its Bundle list. Build requires prepared Host and Client declarations and this workspace's installed development tools; prepare dependencies explicitly with `pnpm install --ignore-scripts`. Local TypeScript is pinned to 5.9.3, tsdown to 0.22.14 and the peer-range validator semver to 7.8.4; commands invoke Node tools directly and do not install dependencies. Build and installation inspect the selected checkout's source package versions against the plugin's peer requirements, and build also rejects missing declaration exports before linking dependencies or replacing plugin artifacts. Build the Host after its source changes; declaration presence is not a freshness check. Agent Games typecheck includes its Host-before-Client build because its public type export is emitted by the Host program.

Installation uses the built CLI at `$DSH_CHECKOUT/apps/cli/lib/bin.js` and the selected `DSH_HOME`/`DSH_PROFILE`, never an unrelated PATH CLI. It adds the absolute `packages/dsh-agent-games/` path through `dsh plugin`; removal uses the same transaction. The transaction owns dependency, pnpm lockfile, resolution and Bundle changes. After installation, `inspect` must name the selected package directory, one Bundle and a matching lock entry. After removal, dependency, resolution and Bundle must be absent; retained transitive consumers require investigation. No operation restarts a service.

For an existing root-package installation, inspect the current profile and retain its overrides, runtime data and existing Host receipt. Build the candidate, then use `setup --install` to replace the old root `link:`/`file:` coordinate with the child package through the selected CLI. Do not hand-edit only the Bundle or manifest. Update consumer-owned build aliases, scripts and paths that read the old root `src/`, `lib/` or patch locations; stable npm imports remain unchanged. A prior build or historical receipt does not establish acceptance of the changed profile. Probe changed composition in a private Home with the target package set before an authorized managed activation.

The built Host entry resolves `../games/` relative to `lib/index.js` (`packages/dsh-agent-games/src/index.ts`, `DEFAULT_GAMES_DIR`). Thus a root install's effective default is `<old-checkout>/games/`; the migrated default is `<new-checkout>/packages/dsh-agent-games/games/`. Before switching a live checkout or replacing that link, retain every existing game file, including untracked/edited files. An explicit persisted `gamesDir` still points to its original absolute directory and must remain valid. Either preserve that directory unchanged and keep its configured path, or copy its exact contents into a separately selected retained directory and update the existing `gamesDir` setting deliberately. Never overwrite user games with bundled defaults; moving tracked prompts alone is not a user-data migration.

### Upgrade and verification

After a Harness upgrade, inspect settings persistence, management RPC/connection, native Plugins extension and browser injection APIs before adapting their consumers. Build Host before Client through the owned script. Keep model and browser on the same catalog and keep dependency hints advisory. Prefer the target's native extension points; if a required effect cannot be supplied, report the missing capability before proposing a Host patch.

Run `DSH_CHECKOUT="$DSH_CHECKOUT" npm test` from this repository only when the published client artifact import surface needs verification. For affected product behavior, exercise the real model/browser acceptance above, including cross-surface edits, a directory switch, invalid or missing game ids, missing optional dependencies and a cold browser load with one client entry and no relevant error. Parsing Markdown or downloading `lib/client.js` does not prove gameplay or model-context admission.

Keep the configured game directory, including uncommitted files, and Host settings/session data. Removing Agent Games must not remove shared-room or spawn-agent. Verify the tool and manager disappear after activation while those independent capabilities remain. Never restore `undercover-notool.md` during cleanup.

## Conditional avoidance

- A migration must not infer that a deleted historical game was lost and restore it. The single quick `undercover` entry is intentional.
- Changing the configured directory must not split model and browser operations across different catalogs.
- Dependency metadata must not become a runtime load dependency or block editing when another plugin is absent.
- UI convenience must not require loading every prompt into model context.

## Target-dependent commitments

- When the Host exposes an official Plugins settings extension, Agent Games contributes its compact entry and manager there. A Host without that concept does not need a recreated imitation of the old Plugins page; the confirmed catalog-management capability uses the target's applicable native surface.
- When the deployment exposes a plugin inventory, the manager shows dependency status from it. A target without an inventory concept does not gain a package-owned scanner merely to reproduce those badges; dependency metadata remains editable and advisory.
- When Markdown files remain the deployment's game-resource format, maintenance preserves their content and metadata without conversion. A target using another user-editable resource mechanism must preserve the confirmed catalog and user content, not the old serialization for its own sake.

Exact spacing and component choice are not yet locked behavior. A later user correction can make a concrete presentation detail part of STATE.

## Non-goals

- Owning rooms, players, messages, models, roles, or game adjudication.
- Loading every game prompt into every conversation.
- Preserving the injector-based loading mechanism.

## Maintenance verification

Confirmed product behavior is maintained in this map. Do not regenerate a parallel UI, routing or service-workflow test suite from it. Use direct observation for the affected interaction; retain only useful external-contract, artifact-compatibility and mechanical-integrity checks, selecting them when that surface changes. The root manifest lists any retained check entry; it is not a mandatory maintenance gate. [The cleanup record](../logs/2026-09-08-test-authority-cleanup.md) explains the selection and what was actually checked.
