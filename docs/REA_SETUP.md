# REA skill installation and evidence run

## What was installed

The requested skill is the official **“Reverse Engineer Anything”** skill from
[`morluto/rea`](https://github.com/morluto/rea): `reverse-engineer-anything`.

It was installed globally with the skills CLI:

```bash
NPM_CONFIG_CACHE="$PWD/.npm-cache" \
  npx --yes skills add morluto/rea \
  --skill reverse-engineer-anything \
  --agent codex --global --yes --copy --no-telemetry --json
```

Result:

- Skill directory: `/Users/abdulqawi/.agents/skills/reverse-engineer-anything`
- DSH detects it from its user-agents skills root and added
  `reverse-engineer-anything` to the live available-skills catalog without a
  restart.
- Source revision hash reported by the installer:
  `026b424a0cff05f0cbc46cfbfbc963cd141f7e54108be4edcd1eaa8545fde1e8`.
- Scope: global. The CLI recorded the agent as “Codex” because Codex's skills
  directory is the shared `~/.agents/skills`; no Codex-specific files were
  needed for DSH.

The installer's security panel reported **Gen: Safe**, **Socket: 0 alerts** and
**Snyk: High Risk** with three instruction-level findings
(`W007` credential handling, `W011` third-party-content exposure,
`W013` system-service changes). The finding text was reviewed at
<https://www.skills.sh/morluto/rea/reverse-engineer-anything/security/snyk>;
they describe the toolkit's general capabilities, not an exploit in this
machine's installation. We installed only the skill instructions and did not
run `rea setup` or register its MCP server in DSH.

If the MCP server is wanted in DSH later, that is a separate profile
registration step. The skill explicitly says it does not add tools to a running
agent by itself.

## How the analysis was run

REA CLI version **7.1.0** was acquired with `npx rea-agents@latest`.

The machine's default Node.js is **v24.7.0**, while `rea-agents@7.1.0` requires
`^24.22.1` (or 22.23.4+/26.12.1+). The initial `npx` run therefore stopped at
its engine check. For the CLI only, we used the Node.js **24.22.3** runtime
already bundled with DeepSeek Harness Desktop:

```bash
ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" \
  .npm-cache/_npx/af752b90495482d7/node_modules/rea-agents/scripts/rea.mjs \
  analyze-javascript-application "$PWD/research/live/site" \
  --detail complete --json > research/rea-analysis.json
```

The first provider attempt failed because REA's macOS process-ownership helper
needed to compile a Swift module cache under `/var/folders` and the workspace
sandbox denied that write. Re-running the same authorized analysis with
`danger-full-access` for that command allowed the helper compile and completed
successfully. No target code was executed by REA; it parsed source as inert
text.

## Evidence summary

- Evidence ID:
  `ev_d643b39dd2ce9eb9935aab6320d3df8c3f146b23d37c2a45f279b9da48cfe277`
- Operation: `analyze_javascript_application`
- Full evidence: [`research/rea-analysis.json`](../research/rea-analysis.json)
  (82 MB JSON)
- Digest: [`research/rea-summary.json`](../research/rea-summary.json)

| Metric | Value |
|---|---:|
| Relevant files | 112 |
| Parsed JavaScript files | 111 |
| Parse failures | 0 |
| Text bytes read | 3,540,578 |
| AST nodes visited | 582,629 |
| Function nodes | 1,379 |
| Semantic graph nodes | 48,286 |
| Semantic relations | 44,923 |
| Findings | 81 |

Important REA limitations recorded in the evidence:

- It is static analysis, not runtime observation. Runtime behavior, endpoints
  and storage relationships were checked separately with browser and Node
  tests in this workspace.
- The six inline JavaScript bodies in `game.html` were not parsed by REA; their
  viewport, CSS/script loader and service-worker registration logic was read
  and tested directly.
- Plain scripts are not ESM/CommonJS modules, so REA reports `modules: 0`;
  there is no webpack/Electron main/preload boundary in this target.
- Its semantic graph coverage is partial; endpoint values remain dynamic in
  many fetch call sites (10 request nodes were recovered).

The REA evidence was used as a cross-check of the captured code inventory and
parse health. The architecture notes were written from the actual source and
the browser smoke tests.
