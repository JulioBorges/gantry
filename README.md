# Gantry

**Turn an approved Spec into verified software deliveries inside your coding
harness.**

[![CI](https://github.com/JulioBorges/gantry/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/JulioBorges/gantry/actions/workflows/ci.yml)
[![Release](https://github.com/JulioBorges/gantry/actions/workflows/release.yml/badge.svg)](https://github.com/JulioBorges/gantry/actions/workflows/release.yml)
[![npm version](https://img.shields.io/npm/v/%40julioborges%2Fgantry)](https://www.npmjs.com/package/@julioborges/gantry)
[![GitHub release](https://img.shields.io/github/v/release/JulioBorges/gantry)](https://github.com/JulioBorges/gantry/releases)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Python: 3.10+](https://img.shields.io/badge/python-3.10%2B-blue.svg)](#requirements)
[![Agent Skills](https://img.shields.io/badge/Agent-Skills-orange.svg)](#installation)
[![Status: early development](https://img.shields.io/badge/status-early%20development-yellow.svg)](#project-status)

![Gantry crane](assets/gantry.png)

Gantry is an open source, harness-neutral skill pack for agentic software
development. Deterministic scripts decide which Issues are ready and whether
checks pass. Fresh agents implement, review, and challenge each delivery. You
approve the plan and decide how the resulting Run is handed off.

[Get started](#usage) · [Greenfield example](#greenfield-build-a-new-project) ·
[Brownfield example](#brownfield-extend-an-existing-project) ·
[Contribute](#contributing)

## Hook compatibility

Claude Code hooks now return the documented
`hookSpecificOutput` JSON for both allowed and denied tool calls. Recording hooks
return an empty JSON object. Generated commands resolve the project directory from
`CLAUDE_PROJECT_DIR`, falling back to the current directory when that variable is
absent or empty. Each harness's wiring owns its protocol and environment conventions;
the Claude template does not depend on Cursor-specific variables. Host Harness and
role selections remain repository policy decisions. OpenCode and Antigravity keep
their existing guard response formats. Cursor can import the corrected Claude hook
protocol; this does not establish a new support tier or claim a live Cursor fixture result.

After updating the installed skills, rerun `/gantry-setup` and choose **merge** for
the existing policy to regenerate `.claude/settings.json`. Updating the skill files
alone does not rewrite previously generated hook commands. Review the proposed
policy and hook changes before applying them. Restart Cursor if it retains the old
configuration.

## Release 1.3.1

Gantry fixes the failing `npm audit --audit-level=high` gate in CI: the locked
`tar 7.5.22` (via the `skills` dependency) was covered by 17 high-severity
advisories, all patched only in `tar 8.0.0+`. An npm override now pins `tar` to
`^8.0.2` (resolved `8.1.3`), with no API change — the `skills` CLI only uses
`tar` extraction calls that behave the same in `tar` 8.

## Release 1.3.0

Gantry adds per-operator machine profiles for Host Harness settings, a verified
bounded role execution adapter, and Run execution reliability improvements: Runs
pause cleanly when verification prerequisites are unavailable, report attributable
waiting states with truthful timing, and let stopped Runs resume in the same
worktree or be discarded.

Planning and board workflows now include cost and effort tracking, plan reuse,
board CLI support, and explicit host prompting in `gantry-plan` instead of
stopping silently. Hook templates return `PreToolUse` JSON compatible with both
Claude and Cursor, and the bundled `skills` dependency is updated to `1.9.0`.

## Release 1.2.0

Gantry resolves the current invocation's Host Harness independently from the
configured role executors. Setup diagnoses missing or incompatible host evidence
and requires explicit selection when the invocation cannot establish its host.
Research honors its selected executor while preserving textual results.

Recovery preserves the same Run, role selections, worktree and correction budgets.
Changing the Host Harness requires explicit operator approval and records sanitized
transition evidence. Claude Code guard hooks use the native JSON response format,
and repeated setup recognizes the current hook commands without duplicating them.

## Release 1.1.1

Frontend completion now accepts an executed, passing absolute check named
`browser-validation` in `.gantry/config.json`. Its command must exercise a browser
or verify revision-bound browser evidence; the Critic independently checks that
proof. Missing, failed, skipped, unexecuted and differential checks remain pending.

Default role selections now use Claude Opus 5.5 for planning, review and Critic,
Claude Sonnet 5.5 for implementation, GPT-6.1 Sol for Codex and DeepSeek V4.1 Flash
for OpenCode. These are configurable defaults, not proof of live model access;
preflight still validates the selected harness and authentication, and runtime
model fallback remains forbidden. Existing explicit repository/Run/Issue selections
keep precedence. Historical fixture receipts retain their original model identities.

## Why Gantry?

Agent-written code needs more than a passing test suite and a completion summary.
Gantry gives each delivery a repeatable path from requirements to independent
verification:

- **Plan before building.** Validate the Spec, create vertical-slice Issues, and
  critique the breakdown before asking for your approval.
- **Verify independently.** A fresh Critic runs acceptance checks and real
  repository gates, demanding evidence for every criterion.
- **Respect dependencies.** Scripts compute readiness from the blocker graph;
  accepted branches integrate serially with gates after every merge.
- **Track delivery in Git.** Markdown Issues and `ROADMAP.md` record completion;
  only the roadmap script updates authoritative status and checkboxes.
- **Keep decisions in your harness.** Review plans, proposed lessons, draft PRs,
  and cleanup without a separate execution service.

Named after the [gantry crane](https://en.wikipedia.org/wiki/Gantry_crane), the
pack provides the rails for the work. See [ADR-0004](docs/adr/0004-skill-pack-instead-of-an-engine.md)
for the product boundary.

## Project status

The canonical pack lives in `.agents/skills/`. Gantry is under active development.
Capability files declare harness tiers; fixture validation is required before
claiming support for a particular integration. See [PRD §13](PRD.md#13-harness-support)
for harness support and fixture requirements. A declared tier does not prove every harness version
has been exercised.

The npm installer is published as `@julioborges/gantry`. The npm badge above
shows the published version; new releases require maintainer authorization.

## Requirements

| Component | Requirement |
|---|---|
| Workflow | Python 3.10+ and Git |
| Agent environment | A coding harness that can load skills and run commands |
| npm installer | Node.js 22.20.0+ |
| Draft Run PR (optional) | `gh`, authenticated with access to the repository |
| Project checks | Your project's own toolchain and dependencies |

Gantry's workflow scripts use only the Python standard library. Your project's
checks can require additional tools. Keep the host harness open during a Run;
Gantry does not continue as a background service.

## Installation

Run this in the project where you want to use Gantry:

```bash
npx skills add JulioBorges/gantry
```

Select all four skills and your harness in the installer:

| Skill | Purpose |
|---|---|
| `gantry-setup` | Configure artifact locations, templates, checks, Git policy, and hooks |
| `gantry-plan` | Turn a goal or existing Spec into an approved Spec and vertical Issues |
| `gantry` | Execute an approved Spec through implementation, verification, and handoff |
| `gantry-dashboard` | Open the read-only kanban for recorded Runs |

You can also copy or symlink the four directories into
`<repo>/.agents/skills/` or `~/.agents/skills/`. The repository copy wins.

The npm package includes a bundled installer:

```bash
npx @julioborges/gantry add
npx @julioborges/gantry add --agent codex --yes
npx @julioborges/gantry add --global
npx @julioborges/gantry add --list
```

`add` delegates to a pinned version of the [skills CLI](https://github.com/vercel-labs/skills)
using the bundled files. Agent selection and global installation options pass
through unchanged. The npm command installs skills; it does not execute a Run.

## Usage

### Via skills (recommended)

Run setup once when adopting Gantry in a repository:

```text
/gantry-setup
```

Review and approve the proposed artifact locations, templates, checks, Git
policy, role defaults, and hooks. This repository setup is not repeated for
every feature.

For a new goal, ask the standalone planning skill to discover the requirements,
write the Spec, and propose vertical Issues:

```text
/gantry-plan Add login via OTP
```

Review the generated `login-otp` Spec, acceptance criteria, Issue breakdown,
dependencies, and Plan Critic result. Approve that exact plan explicitly:

```text
I approve the login-otp Spec and the proposed Issues.
```

Then start one implementation Run:

```text
/gantry Implement the login-otp Spec
```

From that point, Gantry automatically coordinates dependency rounds, TDD
implementation, Review, fresh Critic verification, deterministic gates, serial
integration, roadmap updates, and final handoff. It pauses only when a human
gate or recovery decision is required. Run `/gantry-dashboard` at any time for
read-only visibility.

These are **skill invocations in your coding harness**, not shell commands.

### Via the Python CLI (advanced/manual)

The Python scripts are the low-level deterministic interface used by the
skills. Use them directly for diagnostics, CI, or manual integration—not as a
replacement for the agent roles, operator approvals, and orchestration supplied
by the skills.

```bash
python3 .agents/skills/gantry/scripts/spec.py --check .scratch/delivery-api/spec.md
python3 .agents/skills/gantry/scripts/frontier.py --scope delivery-api --json
python3 .agents/skills/gantry/scripts/gates.py --run --json
python3 .agents/skills/gantry/scripts/roadmap.py check
```

See [Using Gantry](docs/usage.md) for the complete skill-first flow, the Python
CLI responsibilities, and the boundary between them.

## Complete execution examples

The examples below cover one-time setup, planning with `/gantry-plan`, explicit
approval, implementation with `/gantry`, and handoff.

### Greenfield: build a new project

Build a small Python CLI that adds and lists tasks in a local JSON file. Start
with an initial Git commit so the Run has a target branch to branch from:

```bash
mkdir task-cli
cd task-cli
git init -b main
printf '# Task CLI\n' > README.md
git add README.md
git commit -m "Initialize task CLI repository"
npx skills add JulioBorges/gantry
```

**1. Configure the repository.** Open your harness in `task-cli` and send:

```text
/gantry-setup
```

Tell the setup conversation to use `main` as the Git target,
`.scratch/<slug>/` for Specs and Issues, and unittest discovery as the test
gate. Review and approve the complete proposed policy.

**2. Plan the goal.** Send a free-text goal through the planning skill:

```text
/gantry-plan Build a Python CLI that adds and lists tasks in a local JSON file
```

During discovery, confirm these outcomes and boundaries:

- `python3 -m task_cli add "Buy milk" --file tasks.json` creates a stored task
  with a unique ID and reports it to the user.
- `python3 -m task_cli list --file tasks.json` lists stored tasks; a missing file
  produces an empty list without an error.
- Tasks persist across separate CLI invocations. Empty titles and malformed JSON
  produce a clear error and a nonzero exit code without overwriting stored data.
- Tests exercise the CLI with temporary files. No network, accounts, task
  deletion, or UI is included.

`/gantry-plan` writes `.scratch/task-cli/spec.md`, proposes vertical Issues,
checks their budgets and dependencies, runs Plan Critic, and stops. Review the
actual Spec and Issue files rather than assuming any example breakdown is
authoritative.

**3. Approve the concrete plan.** After reviewing the Spec and draft Issues:

```text
I approve the task-cli Spec and the exact Issue breakdown just presented.
```

**4. Execute the approved Spec.** Send:

```text
/gantry Implement the task-cli Spec
```

Answer any preflight choices. Gantry schedules ready Issues,
implements each with TDD, reviews it, runs independent Critic verification, and
integrates accepted work into the Run branch. Successful rounds advance until
the scope completes; no separate command is required for Review, Critic, gates,
or the next dependency round.

**5. Review the handoff.** Expect criterion evidence, integration gate results,
updated Issues and roadmap, the declared support tier, remaining frontier,
optional lesson candidates, and a cleanup plan. If you want the offered PR:

```text
Open the draft Run pull request from the reported Run branch to main using the
verified delivery evidence. Leave merging for my review.
```

If `gh` is unavailable, the Run branch is the handoff. Review the proposed
cleanup separately before authorizing removal of any branches or worktrees.

### Brownfield: extend an existing project

Add pagination to an existing `GET /orders` endpoint while preserving its
current behavior for clients that do not request pagination.

**1. Establish the baseline and install.** In your existing repository, review
`git status`, resolve uncommitted work, install project dependencies, and run the
current checks using the repository's documented commands. Then install Gantry:

```bash
npx skills add JulioBorges/gantry
```

**2. Adapt setup to existing conventions.** Open your harness and send:

```text
/gantry-setup
```

In the setup conversation, ask it to inspect and reuse the existing
`AGENTS.md`, Specs, Issues, ADRs, test commands, target branch, templates, and
hooks. Review the complete proposed policy before approving it.

Approve the concrete settings. Existing debt in a differential check remains
visible; new or aggravated findings block. An absolute check still has to pass.
Setup does not waive a failing baseline or approve the feature plan.

**3. Plan the change.** Send:

```text
/gantry-plan Add pagination to GET /orders while preserving existing clients
```

During discovery, confirm these explicit behaviors:

- Requests without pagination parameters keep the existing response shape,
  ordering, and authorization behavior.
- Requests with `page` and `pageSize` return the agreed paginated contract,
  including stable ordering and the defined metadata.
- Invalid values return the repository's standard client error. Define default
  values, maximum page size, and out-of-range behavior in the Spec.
- Existing clients and access restrictions have regression scenarios. Tests use
  the repository's established integration fixtures and required real services.
- No schema migration, authorization redesign, or unrelated refactoring is
  included.

`/gantry-plan` writes or adapts the canonical `orders-pagination` Spec and
proposes compatibility-focused vertical Issues. After reviewing that exact
Spec and breakdown, send:

```text
I approve the orders-pagination Spec and the Issue breakdown just presented.
```

Then start implementation:

```text
/gantry Implement the orders-pagination Spec
```

Answer the worktree and model choices. Each accepted Issue integrates into the
Run branch serially; gates run after every merge. A red integration gate stops
the Run. Changes to approved behavior or dependencies require a plan amendment.

**5. Inspect results and resume when needed.** Review the same evidence-backed
handoff described in the greenfield example. To revisit an interrupted scope:

```text
/gantry Resume the orders-pagination Spec
```

Continuation is an operator choice, not an automatic budget reset. Once the
scope completes, explicitly authorize the offered draft Run PR if desired,
review it under the repository's normal process, and approve cleanup separately.

## How a Run works

```text
/gantry-setup                         one-time repository adaptation
       ↓
/gantry-plan <goal>                   Spec + vertical Issues + Plan Critic
       ↓
Operator approves Spec and Issues    mandatory human gate
       ↓
/gantry Implement the <slug> Spec    one implementation invocation
       ↓
Preflight → Implement (TDD) → Review → Critic → Serial integration + gates
                    ↑                    │                         ↓
                    └─ bounded fixes ────┘              Next round or handoff
```

After `/gantry` starts an approved Spec, dependency rounds advance automatically.
`--limit` caps Issues per round (default 4); `--budget` caps Critic correction
attempts per Issue (default 2). The single review fix pass is separate. These
limits never approve a plan or restrict a Run to one round.

| Scope | Meaning |
|---|---|
| `delivery-api` | One Spec's Issues |
| `delivery-api#01` | One Issue |
| `wave:1` | A roadmap wave |
| `frontier` | Currently ready work |
| `all` | All discovered Issues |

For a new or unplanned goal, use `/gantry-plan <goal>`. After approving the
generated Spec and Issues, start implementation with `/gantry Implement the
<slug> Spec`.

Workflow scripts own readiness (`frontier.py`), criteria (`acceptance.py`),
gates (`gates.py`), Spec structure (`spec.py`), context estimates (`budget.py`),
result validation (`result.py`), and status updates (`roadmap.py`). Guard hooks
block shortcuts and record events; they never grant completion.

Only Critic acceptance, passing gates, and a clean worktree permit completion.
Gantry offers one draft PR per Run after explicit approval. It never merges
into the target branch. Lessons stay proposals, and cleanup requires approval
of the printed plan.

## Harness capabilities

The current [capability files](.agents/skills/gantry/capabilities/) declare:

| Tier | Harness | Declared capabilities |
|---|---|---|
| Reference | Claude Code | Parallel rounds, native structured output, worktree isolation, per-role models, hooks |
| Supported | Codex | Hybrid process runner (`codex exec`), per-role model selection, independent Critic verification, defense-in-depth git hooks |
| Supported | OpenCode | Per-role models and plugin hooks; script-validated results; manually managed isolation |

### Codex setup and capabilities

- **Installation**: Ensure the Codex CLI is available on `PATH` (`npm install -g @openai/codex`), authenticated via `codex login` (verified with `codex login status`), meeting the minimum version requirement (`0.1.0`).
- **Recommended setup**: Run `/gantry-setup`, select Codex as the Host Harness, and review the proposed policy before it is written. Setup records `execution.hostHarness: "codex"` in `.gantry/config.json`, selects verified default models, and injects Codex host orchestration and defense-in-depth git hooks into `AGENTS.md`.
- **Advanced/manual setup**: Use `python3 .agents/skills/gantry/scripts/setup.py --harness codex --verify-auth` when you specifically need the low-level config writer. `npx @julioborges/gantry add --agent codex --yes` installs the skills; it does not configure a repository Run.
- **Supported Capabilities**: Supported tier with bounded subprocess execution (`codex exec`), per-role model and effort configuration (`low`, `medium`, `high`), Result Contract verification (`result.py`), independent adversarial Critic verification (`acceptance.py`, `gates.py`), and defense-in-depth git hooks.

Use the host's available features without assuming parity. Every final Run
report states its declared tier. Gantry does not provide session security or
output redaction; apply your harness's policy layer for those concerns.

## Dashboard and artifacts

Run `/gantry-dashboard` to open the read-only local kanban.
It displays recorded Runs and operator waits; decisions remain in the harness.

| Artifact | Default location |
|---|---|
| Spec | `.scratch/<slug>/spec.md` |
| Issues | `.scratch/<slug>/issues/` |
| Delivery roadmap | `ROADMAP.md` |
| Repository policy | `.gantry/config.json` |
| Custom templates | `.gantry/templates/` |
| Run logs | `~/.gantry/state/<unit-id>/runs/<run-id>.jsonl` |

Setup can map existing repository locations. Issue status and criteria are the
authority on delivery state; Run logs provide observation across a clone's
worktrees.

## Documentation

- [Product requirements](PRD.md): scope, workflow, and acceptance requirements.
- [Domain glossary](CONTEXT.md): canonical terms and product boundaries.
- [Architecture decisions](docs/adr/): standing decisions.
- [Agent contribution rules](AGENTS.md): repository instructions.
- [Delivery roadmap](ROADMAP.md): implementation progress and dependencies.
- [Workflow skill](.agents/skills/gantry/SKILL.md): execution protocol and references.
- [Usage guide](docs/usage.md): recommended skill flow and advanced Python CLI usage.

## Contributing

Bug reports, documentation improvements, and focused pull requests are welcome.
Use [GitHub Issues](https://github.com/JulioBorges/gantry/issues) to describe a
reproducible problem or propose a change. Delivery Issues used by Gantry itself
remain local Markdown artifacts.

All changes go through a PR; direct commits to `main` are not accepted.
Only [JulioBorges](https://github.com/JulioBorges) reviews and merges contributions.
See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow, branching model, required gates,
and the documented self-review exception for maintainer PRs.

Before changing the pack, read `PRD.md`, `CONTEXT.md`, `docs/adr/`, and `AGENTS.md`.
Keep documentation and generated artifacts in English. Explain behavior changes
and include validation evidence in your pull request.

Run the Python suite from the repository root:

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements-dev.txt
make test
```

For installer or packaging changes, also run:

```bash
npm ci
npm run test:package
npm pack --dry-run
```

Frontend changes require Playwright validation under `AGENTS.md`. Complete
roadmap Issues only when all criteria are met, using `roadmap.py done`, and
verify with `roadmap.py check`.

### Publishing to npm

Releases use the manually authorized [Release workflow](.github/workflows/release.yml).
A version bump goes through a PR, then JulioBorges pushes a tag such as `v0.1.1`
for the merged commit and approves the `npm-release` environment. The workflow
derives the version from the tag and requires matching package and lockfile versions.
The workflow reruns gates, publishes the verified tarball using npm OIDC with
provenance, verifies registry integrity, and creates the GitHub Release for the immutable tag. Merging a PR does not automatically publish.

See the [maintainer release runbook](docs/maintainers/releases.md) for versioning,
authorization, npm trusted publisher setup, and recovery after partial failures.
The package includes only the installer, four skill directories, README and
license; project Issues, fixtures, caches, local configuration and runtime state
are excluded.

## License

Gantry is licensed under the [Apache License 2.0](LICENSE).
