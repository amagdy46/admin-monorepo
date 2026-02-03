# TurboRepo - Monorepo Build Orchestration

## What is TurboRepo?

TurboRepo is a **high-performance build system for JavaScript/TypeScript monorepos**. It doesn't replace your package manager (pnpm, npm, yarn) - it orchestrates tasks across packages intelligently.

Think of it this way:
- **pnpm workspaces** = "These packages live together and can reference each other"
- **TurboRepo** = "When I run `build`, figure out the right order, cache results, and parallelize"

## The Problem TurboRepo Solves

In a monorepo with multiple packages, tasks have dependencies:

```
@repo/admin-shell depends on:
  ├── @repo/core
  ├── @repo/ui
  └── @repo/loyalty-module
        ├── @repo/core
        └── @repo/ui
```

Without TurboRepo, you'd manually:
1. Build `@repo/core` first
2. Then build `@repo/ui`
3. Then build `@repo/loyalty-module`
4. Finally build `@repo/admin-shell`

**TurboRepo automates this entire graph**, running tasks in parallel where possible and caching results.

## How We Configured It

### turbo.json

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "dependsOn": ["^lint"]
    },
    "type-check": {
      "dependsOn": ["^type-check"]
    }
  }
}
```

### Key Concepts

#### 1. **`dependsOn: ["^build"]`**
The `^` prefix means "run this task in all dependencies first."

When you run `turbo build` for `admin-shell`:
```
1. Build @repo/core         (no deps)     ─┬─ parallel
2. Build @repo/ui           (needs core)   │
3. Build @repo/loyalty-module (needs core, ui)
4. Build @repo/admin-shell  (needs all)   ─┘ sequential
```

#### 2. **`outputs: ["dist/**"]`**
Tells Turbo what files to cache. After a successful build, these files are stored. If nothing changed, Turbo skips the build and restores from cache.

#### 3. **`cache: false`**
For `dev` tasks, caching doesn't make sense - we want fresh execution every time.

#### 4. **`persistent: true`**
The `dev` task is long-running (Vite dev server). This tells Turbo not to wait for it to complete.

## Caching in Action

```bash
$ pnpm build
# First run: ~3s, everything builds

$ pnpm build
# Second run: ~0.1s, everything cached!

# Change a file in @repo/ui...
$ pnpm build
# Third run: ~1s, only @repo/ui and dependents rebuild
```

### Cache Keys

Turbo creates cache keys based on:
- File contents (hashed)
- Environment variables
- Task dependencies
- Configuration files

If any of these change, the cache is invalidated for that package.

## pnpm Workspaces Integration

### pnpm-workspace.yaml

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

This tells pnpm: "These directories contain packages that can reference each other."

### Package References

In `apps/admin-shell/package.json`:

```json
{
  "dependencies": {
    "@repo/core": "workspace:*",
    "@repo/ui": "workspace:*",
    "@repo/loyalty-module": "workspace:*"
  }
}
```

The `workspace:*` protocol means "use the local version from this monorepo."

## Commands

| Command | What it does |
|---------|--------------|
| `pnpm dev` | Starts all `dev` tasks (Vite servers) |
| `pnpm build` | Builds all packages in dependency order |
| `pnpm lint` | Runs linting across all packages |
| `pnpm build --filter=@repo/admin-shell` | Build only admin-shell and its deps |

## Why TurboRepo Over Alternatives?

| Tool | Focus | TurboRepo Advantage |
|------|-------|---------------------|
| **Lerna** | Publishing | TurboRepo is faster, better caching |
| **Nx** | Full platform | TurboRepo is simpler, less lock-in |
| **Bazel** | Enterprise | TurboRepo is JS-native, easier setup |

TurboRepo is **focused on one thing**: making builds fast. It doesn't try to be a full platform like Nx, which makes it easier to adopt incrementally.

## Real-World Benefits

### 1. **CI/CD Speed**
- Remote caching shares build artifacts across CI runs
- A PR that only changes `loyalty-module` doesn't rebuild `core` or `ui`

### 2. **Developer Experience**
- `pnpm dev` starts everything with one command
- Changes in shared packages hot-reload in the app

### 3. **Team Scalability**
- Teams can own their packages independently
- Clear boundaries through package.json dependencies
- No stepping on each other's toes

## Debugging

```bash
# See what Turbo would do without running
pnpm turbo build --dry-run

# See the task graph
pnpm turbo build --graph

# Force rebuild (ignore cache)
pnpm turbo build --force
```

## Summary

TurboRepo gives us:
- **Automatic task ordering** based on package dependencies
- **Intelligent caching** that speeds up builds dramatically
- **Parallel execution** where safe
- **Simple configuration** that stays out of the way

It's the foundation that makes our monorepo manageable as it grows.
