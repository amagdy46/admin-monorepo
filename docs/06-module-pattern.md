# Module Pattern - How Loyalty Module Integrates

## The Vision: Truly Independent Feature Modules

The goal is to allow teams to develop features independently:

```
Team A: Works on admin-shell (core app)
Team B: Works on loyalty-module (feature)
Team C: Works on billing-module (future feature)
```

Each team:
- Has their own package
- Writes their own routes, APIs, components
- Tests independently
- Deploys together through the shell

## How It Works in This Project

### Current Approach: File-Based Routes in Shell

The simplest approach that works with TanStack Start:

```
apps/admin-shell/src/routes/
├── __root.tsx           # Shell owns the root
├── index.tsx            # Shell route
├── reports.tsx          # Shell route
├── loyalty.tsx          # Copied from module (or re-exported)
├── loyalty.index.tsx    # Copied from module
└── loyalty.tiers.tsx    # Copied from module
```

The loyalty module provides:
- **Route components** (the actual pages)
- **API hooks** (data fetching)
- **Schemas** (validation)

The shell imports and uses them in its route files.

### Module Structure

```
packages/loyalty-module/
├── src/
│   ├── routes/
│   │   ├── loyalty.tsx           # Layout component
│   │   ├── loyalty.index.tsx     # Index page component
│   │   └── loyalty.tiers.tsx     # Tiers page component
│   │
│   ├── api/
│   │   └── tiers.ts              # useTiers hook
│   │
│   └── schemas/
│       └── search-params.ts      # Zod schemas for URL state
│
├── package.json
└── tsconfig.json
```

### Shell Integration

The shell's route files import from the module:

```typescript
// apps/admin-shell/src/routes/loyalty.tiers.tsx
import { createFileRoute } from '@tanstack/react-router'
import { zodValidator } from '@tanstack/zod-adapter'

// Import from the module package
import { TiersPage } from '@repo/loyalty-module/routes'
import { tiersSearchSchema } from '@repo/loyalty-module/schemas'

export const Route = createFileRoute('/loyalty/tiers')({
  validateSearch: zodValidator(tiersSearchSchema),
  component: TiersPage,
})
```

## What the Module Exports

### Routes (Page Components)

```typescript
// packages/loyalty-module/src/routes/loyalty.tiers.tsx
import { Card, Button } from '@repo/ui'
import { useTiers } from '../api/tiers'
import type { TiersSearchParams } from '../schemas/search-params'

interface TiersPageProps {
  search: TiersSearchParams
}

export function TiersPage({ search }: TiersPageProps) {
  const { page, status } = search
  const { data: tiers, isLoading, error } = useTiers(status)

  // ... component implementation
}
```

### API Hooks

```typescript
// packages/loyalty-module/src/api/tiers.ts
import { useQuery } from '@tanstack/react-query'

export interface Tier {
  id: string
  name: string
  minPoints: number
  status: 'active' | 'inactive'
  benefits: string[]
}

async function fetchTiers(status?: string): Promise<Tier[]> {
  // API call implementation
}

export function useTiers(status?: string) {
  return useQuery({
    queryKey: ['tiers', { status }],
    queryFn: () => fetchTiers(status),
  })
}
```

### Schemas

```typescript
// packages/loyalty-module/src/schemas/search-params.ts
import { z } from 'zod'

export const tiersSearchSchema = z.object({
  page: z.number().min(1).catch(1),
  status: z.enum(['active', 'inactive', 'all']).catch('all'),
})

export type TiersSearchParams = z.infer<typeof tiersSearchSchema>
```

### Package Exports

```json
// packages/loyalty-module/package.json
{
  "name": "@repo/loyalty-module",
  "exports": {
    "./routes": "./src/routes/index.tsx",
    "./schemas": "./src/schemas/search-params.ts",
    "./api": "./src/api/tiers.ts"
  }
}
```

## Benefits of This Pattern

### 1. **Team Independence**

Each team can work on their module without conflicts:

```
loyalty-module/
  └── Team B makes changes here

billing-module/  (future)
  └── Team C makes changes here

admin-shell/
  └── Team A integrates modules
```

### 2. **Clear Boundaries**

Dependencies are explicit in package.json:

```json
// admin-shell/package.json
{
  "dependencies": {
    "@repo/loyalty-module": "workspace:*",
    "@repo/billing-module": "workspace:*"  // Future
  }
}
```

### 3. **Shared Infrastructure**

All modules use the same:
- **QueryClient** from `@repo/core`
- **UI Components** from `@repo/ui`
- **Tailwind Config** from `@repo/tailwind-config`

```typescript
// In any module
import { Card, Button } from '@repo/ui'
import { useQuery } from '@tanstack/react-query'  // Same QueryClient
```

### 4. **Type Safety Across Boundaries**

TypeScript ensures modules integrate correctly:

```typescript
// If TiersPage expects { search: TiersSearchParams }
// and the route passes { search: WrongType }
// TypeScript will error at compile time
```

### 5. **Independent Testing**

```bash
# Test just the loyalty module
pnpm test --filter=@repo/loyalty-module

# Test just the shell
pnpm test --filter=@repo/admin-shell
```

## Future Possibilities

### Dynamic Module Loading

For very large apps, modules could be lazy-loaded:

```typescript
// Dynamically import module routes
const LoyaltyModule = lazy(() => import('@repo/loyalty-module/routes'))
```

### Module Federation

For truly independent deployment:

```
┌─────────────────┐
│   admin-shell   │  (Deployed independently)
│   (Host)        │
└────────┬────────┘
         │ Remote imports at runtime
         ▼
┌─────────────────┐     ┌─────────────────┐
│ loyalty-module  │     │ billing-module  │
│ (Remote)        │     │ (Remote)        │
└─────────────────┘     └─────────────────┘
```

This is advanced and requires additional setup, but the monorepo structure makes it possible.

### Plugin System

Modules could register themselves:

```typescript
// Module declares its routes
export const loyaltyModuleConfig = {
  basePath: '/loyalty',
  routes: [...],
  navigation: [
    { label: 'Loyalty', to: '/loyalty', icon: StarIcon }
  ]
}

// Shell discovers and registers modules
const modules = [loyaltyModuleConfig, billingModuleConfig]
```

## How to Add a New Module

### 1. Create the Package

```bash
mkdir -p packages/billing-module/src/{routes,api,schemas}
```

### 2. Add package.json

```json
{
  "name": "@repo/billing-module",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "exports": {
    "./routes": "./src/routes/index.tsx",
    "./schemas": "./src/schemas/search-params.ts",
    "./api": "./src/api/invoices.ts"
  },
  "dependencies": {
    "@repo/core": "workspace:*",
    "@repo/ui": "workspace:*"
  }
}
```

### 3. Implement Routes, API, Schemas

Follow the same patterns as loyalty-module.

### 4. Add to Shell

```bash
# Add dependency
pnpm add @repo/billing-module --filter @repo/admin-shell
```

### 5. Create Route Files in Shell

```
apps/admin-shell/src/routes/
├── billing.tsx
├── billing.index.tsx
└── billing.invoices.tsx
```

### 6. Add Navigation

Update the Sidebar to include billing links.

## Summary

The module pattern provides:

| Benefit | How |
|---------|-----|
| **Team Independence** | Separate packages with clear boundaries |
| **Type Safety** | Shared types, TypeScript enforcement |
| **Code Reuse** | Shared UI and core packages |
| **Scalability** | Add modules without touching existing code |
| **Testing** | Independent test suites per module |

It's a practical approach that balances independence with simplicity, making it easy for multiple teams to collaborate on the same admin dashboard.
