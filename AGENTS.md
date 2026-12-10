# AGENTS.md

Instructions for every AI coding agent (Claude Code, Codex, Cursor, Copilot,
Gemini / Antigravity) and for people. This file is the single source of truth:
`CLAUDE.md` only imports it, and the topic rules live in `.agents/rules/`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Ground rules for agents

1. **Never edit this file or `.agents/rules/` to make them describe your
   code.** If a rule blocks what you are doing, stop and ask. Change the rules
   only when the person asked for that change. The `nextjs-agent-rules` block
   above is the exception: `next dev` rewrites it, so commit it as it is.
2. **Next.js 16.4 changed a lot.** Check `node_modules/next/dist/docs/` and the
   installed `.d.ts` files before assuming an API — `proxy.ts` (replacing
   `middleware.ts`), `{ error, retry }` in error boundaries, `cacheComponents`,
   and `partialPrefetching` differ from older Next.js versions.
3. **Verify before claiming.** Run `yarn typecheck`, `yarn lint`, `yarn test`
   and `yarn build`, and report the real exit codes. Never say something
   passes without having run it.
4. **Don't silence a lint rule to make a diff look clean.** Every
   `eslint-disable` must name the rule and say why after `--`; the lint fails
   otherwise. If a rule is wrong, say why and disable it deliberately.

## Project

Next.js boilerplate. Every web app starts from a clone of this, so a mistake here
is copied into every project — prefer the correct fix over the quick one.

**Stack:** Next.js 16.4 (App Router · Cache Components · Partial Prefetching ·
Typed Routes) · React 19.2 (Compiler on) · Tailwind CSS 4 · TanStack Query 5 ·
Zustand 5 · React Hook Form + Zod 4 · Axios · Lucide icons · Vitest 5 +
Testing Library

## Commands

```bash
yarn dev            # dev server (Turbopack)
yarn build          # production build
yarn start          # start production server
yarn typecheck      # next typegen && tsc --noEmit
yarn lint           # ESLint, fails on any warning (--max-warnings 0)
yarn lint:fix
yarn format         # Prettier
yarn format:check
yarn test           # Vitest (single run)
yarn test:watch
yarn test:coverage
```

A pre-commit hook runs ESLint and Prettier on the staged files and then
`yarn typecheck`. CI runs the full set on every push and PR.

## Read before acting

These files carry decisions already made. Read the relevant one **before**
writing code in that area, not after something breaks.

| Before you                                               | Read                           |
| -------------------------------------------------------- | ------------------------------ |
| Write or change any test                                 | `.agents/rules/testing.md`     |
| Touch Next.js APIs, routing, caching or `next.config.ts` | `node_modules/next/dist/docs/` |
| Touch route guards, `proxy.ts`, `ClientOnly` or `app/`   | `.agents/rules/gotchas.md`     |
| Touch auth, cookies, session or the 401 token refresh    | `.agents/rules/gotchas.md`     |
| Touch dark mode or hydration-sensitive hooks             | `.agents/rules/gotchas.md`     |
| Add, remove or bump a dependency                         | `.agents/rules/gotchas.md`     |
| Write a commit message or open a PR                      | `CONTRIBUTING.md`              |

## Non-negotiables

1. **`src/app/page.tsx` is a dispatcher**, never a screen.
2. **Colors come from `src/theme/colors.ts`.** No hardcoded hex, no colors
   built from strings.
3. **Theme with paired classes** (`bg-white dark:bg-neutral-900`), not with
   `isDark ? … : …` in `style`.
4. **Generic UI goes in `components/ui` from its first use; domain UI goes
   in `components/screens/<route>`.** See "Components".
5. **Extend `ui/` before inlining.** When a `ui/` component covers part of the
   need, add the missing generic prop to it instead of rewriting its markup in
   a screen.
6. **A screen's `index.tsx` only orchestrates.** Hooks, state and composition;
   no hand-built controls, no long inline loading/empty/error markup.
7. **Screens reach the API only through `hooks/api`.**
8. **English in code, Portuguese only in strings the user reads.**

## Enforced by the linter

These fail `yarn lint`, so the error message is your guide. They are listed so
you know the reason before you hit them.

| Rule                                                                    | Lint rule                           |
| ----------------------------------------------------------------------- | ----------------------------------- |
| No `next/image`, no `z` from `zod`, no `render` from Testing Library    | `no-restricted-imports`             |
| No relative import 3+ levels deep                                       | `no-restricted-imports`             |
| No colors built from strings (`${colors.x}1F`)                          | `no-restricted-syntax`              |
| No `isDark ?` inside `style`                                            | `no-restricted-syntax`              |
| Layers point downward; screens never import `services/api`              | `import-x/no-restricted-paths`      |
| A route imports only its own screen components (or an ancestor route's) | `local/screen-boundaries`           |
| `ui/` and `layout/` never import `screens/`                             | `import-x/no-restricted-paths`      |
| Screen entry `index.tsx` ≤ 150 lines, components ≤ 200, the rest ≤ 300  | `max-lines`                         |
| Only `app/` imports `src/server/`, and it imports no client code        | `import-x/no-restricted-paths`      |
| `eslint-disable` names the rule and gives a reason                      | `local/require-disable-description` |
| No import cycles                                                        | `import-x/no-cycle`                 |
| Zero warnings                                                           | `--max-warnings 0`                  |

The linter cannot judge everything: read "Components" below even when the lint
is green.

## Architecture

### Folder map

```
assets/
  icons/              Custom SVGs Lucide lacks (client exceptions) + index.ts
src/
  app/                Routes. Next.js App Router, file-based.
    page.tsx          Root route. Dispatcher only — see conventions.
    layout.tsx        Root HTML shell, zero-FOUC theme script, Providers
    error.tsx         Segment error boundary ({ error, retry })
    global-error.tsx  Root error boundary ({ error, retry })
    not-found.tsx     404 route
    (auth)/           Unauthenticated routes (/login)
    (main)/           Authenticated shell + routes (/home)
  components/
    ui/               Generic pieces with no domain knowledge.
    layout/           App chrome (AppHeader, ClientOnly, Providers).
    screens/          Mirror of app/. Single-screen components.
  constants/          App metadata, routes, storage keys, typed query keys.
  contexts/           React contexts (AuthContext)
  hooks/
    api/              Server calls. One hook file per domain.
    common/           Reusable hooks, exported through index.ts
  services/
    api/              Raw API functions. No React.
    http.ts           Axios instance + auth header + deduplicated 401 refresh
    queryClient.ts    SSR-safe QueryClient factory + global MutationCache
  store/              Zustand stores
  test/               Test helpers. Never imported by app code.
  theme/              colors.ts (source of truth) + global.css
  types/              Domain and API types (TUser, TAuthSession, TProblemDetails)
  utils/              Pure helpers + cookie/session utilities. No React.
  validation/         Zod config (zod.ts) + form schemas (*.validation.ts)
  server/             Optional. Server-only code for Route Handlers (see below)
  env.ts              Fail-fast environment variable validation
  proxy.ts            Next.js request proxy (optimistic route guard)
@types/               Ambient declarations, module augmentation
```

### Layering

Dependencies point **downward only**. A lower layer must never import from a
higher one.

```
app/  →  components/  →  hooks/  →  services/  →  utils/ · types/ · constants/
                     ↘  store/  ↗
```

`import-x/no-cycle` is an ESLint **error**, so a violation fails the lint. The
common way to create one is a low-level module importing a type from a
component. If a store needs a type used by a component, the type belongs in the
store (or `types/`) and the component imports it — not the other way around.

### Data flow

```
Screen → hooks/api/useThing → services/api/thing → services/http (axios)
```

- `services/api/*` are plain async functions. No React, no hooks.
- `hooks/api/*` wrap them in `useQuery` / `useMutation`.
- Screens only ever touch `hooks/api/*`, never `services/` directly.

### Components

Where a component lives follows from **what it knows**, not from how many
screens use it today.

| The component                                                  | Lives in                                              |
| -------------------------------------------------------------- | ----------------------------------------------------- |
| Knows nothing of the domain (props are text, numbers, slots)   | `components/ui/`, **from its first use**              |
| Knows the domain (takes a `TUser`, calls a hook, shows a rule) | `components/screens/<route>/Name/`                    |
| Domain component shared by sibling routes                      | Their common ancestor folder in `screens/`            |
| Used by one parent component only                              | Nested inside that parent's folder                    |
| The screen itself                                              | `components/screens/<route>/index.tsx` (orchestrator) |

A search field, a pagination bar, a page header, an empty or error state are
generic even when only one screen exists: build them in `ui/` on the first
screen that needs them. `UsersTable`, `UserFormModal` and `KanbanColumn` know
the domain and stay with their route. If a generic component in `screens/`
turns out to be reusable, move it to `ui/`; if a `ui/` component starts taking
domain types, it was never generic: move it back.

`ui/` is flat: no atoms/molecules folders. The barrel `ui/index.ts` stays free
of `'use client'` (see `.agents/rules/gotchas.md`).

#### Extend `ui/` before inlining

Before writing markup in a screen, look in `ui/` (`EmptyComponent`,
`ErrorState`, `SearchInput`, `Pagination`, `PageHeader`, `Input`, `Tab`,
`Button`, …). When one covers part of the need, **add the missing generic
prop** (`description`, `action`, `onClear`, a variant) to it, keep the existing
props working and cover the new behavior in its test. Never copy its markup
into the screen. A generic prop describes the UI (`description`); a domain prop
(`userRole`) means the component belongs in `screens/`.

#### The screen is an orchestrator

`components/screens/<route>/index.tsx` calls the `hooks/api` hooks, holds the
screen state (filters, URL params, which modal is open) and composes `ui/` and
its own domain components:

```tsx
<PageHeader actions={<Button text="Novo usuário" />} title="Usuários" />
<SearchInput value={search} onChange={setSearch} />
{isError ? (
  <ErrorState error={error} onRetry={refetch} />
) : (
  <UsersTable users={data?.data ?? []} />
)}
{data && <Pagination {...data.meta} onPageChange={setPage} />}
```

The lint holds it to 150 lines (blank lines and comments not counted) and any
other component to 200. When a screen nears the limit, extract a domain
component or a hook; never raise the limit.

`layout/` holds app chrome — the shell around screens rather than content
inside them (`AppHeader`, `ClientOnly`, `Providers`).

#### Why `screens/` exists

`src/app/` is reserved strictly for Next.js routing files (`page.tsx`,
`layout.tsx`, `error.tsx`, `not-found.tsx`), route metadata, and server-level
wrappers like `<ClientOnly>`.

Keeping screen implementations and screen-local subcomponents in
`src/components/screens/` keeps `app/` declarative, preserves structural parity
with the mobile boilerplate, and cleanly separates Server Component route files
from interactive `'use client'` screen trees.

`screens/` mirrors `app/` **literally** (without route-group parentheses):
route `app/(main)/home/page.tsx` maps to `components/screens/main/home`.

#### Barrels

`ui/`, `layout/`, and `hooks/common/` each export through an `index.ts`, so
consumers import from `@/components/ui`, `@/components/layout`, and
`@/hooks/common`.

`screens/` has **no barrel**. Its components are single-use; a barrel there
would only couple screens to each other.

Between siblings, import relatively (`../ComponentX`). Crossing into another
bucket, use `@/components/ui`. The lint rule that blocks `../../../` doubles as
a depth alarm: needing three levels up usually means the component should
already have been hoisted.

### Where to add things

| Adding                                     | Goes in                                                       |
| ------------------------------------------ | ------------------------------------------------------------- |
| A route                                    | `src/app/(auth)/` or `src/app/(main)/`, as `name/page.tsx`    |
| A generic component (no domain knowledge)  | `src/components/ui/Name/index.tsx` + export in `index.ts`     |
| App chrome (header, shell, wrapper)        | `src/components/layout/Name/index.tsx` + export in `index.ts` |
| A domain component                         | `src/components/screens/<mirror of the route>/Name/index.tsx` |
| A sub-component used by one component only | Nested: `Parent/Child/index.tsx`                              |
| An endpoint                                | Function in `services/api/`, hook in `hooks/api/`             |
| A reusable hook                            | `hooks/common/`, exported through `hooks/common/index.ts`     |
| Global client state                        | `store/` (Zustand)                                            |
| A pure helper                              | `utils/`                                                      |
| A form schema                              | `validation/name.validation.ts`                               |
| A domain type                              | `types/`                                                      |
| An icon                                    | `lucide-react`; only if it lacks one, see "Icons"             |
| Server-only code (Route Handlers)          | `src/server/`, imported only from `src/app/`                  |

### Server-only code (`src/server/`)

The boilerplate talks to an external API, so `src/server/` does not exist.
When a project adds its own Route Handlers (`src/app/api/.../route.ts`) as a
backend-for-frontend, the code they run (database access, secrets, calls to
third-party APIs with private keys) lives in `src/server/`. Add the
`server-only` package (`yarn add server-only`; Next.js would resolve it
without, but `import-x/no-unresolved` would not) and start each of its files
with `import 'server-only'`, so a client import fails the build. Keep
route handlers thin, like the API's controllers. The lint lets only `src/app/`
import it and keeps client code (`components`, `hooks`, `contexts`, `store`,
`services`) out of it.

### The API contract

The backend is [boilerplate-api](https://github.com/eroque55/boilerplate-api).
`NEXT_PUBLIC_API_URL` includes the version (`http://localhost:3333/v1`), so
services use paths relative to it (`auth/login`, `users/me`).

| Call                   | Service                   | Returns        |
| ---------------------- | ------------------------- | -------------- |
| `POST auth/register`   | `authService.register`    | `TAuthSession` |
| `POST auth/login`      | `authService.login`       | `TAuthSession` |
| `POST auth/refresh`    | `services/http.ts` (only) | `TTokenPair`   |
| `POST auth/logout`     | `authService.logout`      | `204`          |
| `POST auth/logout-all` | `authService.logoutAll`   | `204`          |
| `GET users/me`         | `usersService.fetchMe`    | `TUser`        |

Lists come as `TPaginated<T>` (`{ data, meta: { page, pageSize, pageCount, total } }`),
single objects with no envelope, errors as `TProblemDetails`. When the API
changes a schema, update `types/` to match its OpenAPI document at `/docs`.

### Query keys

All keys live in `src/constants/queryKeys.ts` and are type-checked through
module augmentation in `@types/tanStack-query.d.ts`. Never inline a query key
string.

Mutations can declare `meta.invalidateQueries` — the `MutationCache` in
`services/queryClient.ts` invalidates matching queries automatically on success,
and `onError` surfaces API errors through `DefaultModal` unless
`meta.suppressErrorModal` is `true`.

### Providers

`app/layout.tsx` wraps `{children}` in `<Providers>` (`components/layout/Providers`),
which mounts:

```
QueryClientProvider → AuthProvider → {children} + DefaultModal
```

`getQueryClient()` in `services/queryClient.ts` creates a fresh `QueryClient`
per server request (avoiding cross-request cache leakage during SSR) and reuses
a module singleton in the browser. Never instantiate `new QueryClient()` directly
inside a component render body.

## Conventions

### Hard rules

Breaking any of these either fails the lint or breaks the app.

#### Imports the linter blocks

| Never import                                | Import instead                                      |
| ------------------------------------------- | --------------------------------------------------- |
| `Image` from `next/image`                   | `@/components/ui`                                   |
| `z` from `zod`                              | `@/validation/zod` (configured with pt-BR messages) |
| `render` from `@testing-library/react`      | `@/test/utils` (`render` or `renderWithProviders`)  |
| Relative paths 3+ levels deep (`../../../`) | The `@/` alias                                      |

#### `src/app/page.tsx` stays a dispatcher

`src/app/page.tsx` redirects immediately to `HOME_ROUTE`, while `src/proxy.ts`
handles optimistic session redirects before rendering. Never place UI inside
`src/app/page.tsx`.

#### Colors come from `src/theme/colors.ts`

It is the single source of truth; `tailwind.config.mts` feeds it to Tailwind v4
via `@config` in `src/theme/global.css`. Never hardcode hex values in components
— use Tailwind classes (`bg-primary`, `text-danger`) or `colors.*` from
`@/theme/colors`.

#### Pair light and dark classes

Dark mode is class-based (`@custom-variant dark (&:where(.dark, .dark *))`).
Whenever you style surfaces, borders, or text, pair light and dark variants
explicitly: `bg-white dark:bg-neutral-900`, `border-neutral-200 dark:border-neutral-800`,
`text-neutral-900 dark:text-neutral-100`.

#### Icons come from Lucide

Every icon is a `lucide-react` component rendered through `Icon` from
`@/components/ui`: `<Icon icon={Eye} size={18} />`. Browse the set at
https://lucide.dev/icons and import icons by name, so the bundle carries only
the ones used. A custom SVG is the exception, for an icon the client's design
requires and Lucide lacks (a brand logo, a bespoke pictogram): save it as
`assets/icons/Name.svg`, export it from `assets/icons/index.ts` as `NameIcon`,
and pass it to the same `Icon`. Draw it on a 24×24 `viewBox` with
`stroke="currentColor"` so `color`, `size` and `strokeWidth` work as they do
for Lucide. Never use a custom SVG for something Lucide already has.

Components that show an icon in a slot (`Button` `leftIcon`/`rightIcon`,
`Input` `leftIcon`/`rightIcon`, `EmptyComponent` `icon`) take an element, not
props: `leftIcon={<Icon icon={Plus} />}`. The slot sizes an icon that has no
`size-*` class (16px in `Button`, 18px in `Input`, 32px in `EmptyComponent`).
See `.agents/rules/gotchas.md` for why it is an element.

#### Language

Code, comments, commits, test names, documentation, and file names in **English**.
Portuguese **only** for strings the user reads — UI copy, validation messages,
and error text.

### Style

- Components: arrow functions. `react/function-component-definition` enforces it.
- Types: `type`, not `interface`. `@typescript-eslint/consistent-type-definitions`
  enforces it.
- Components live in `Name/index.tsx`. Sub-components nest in their parent's folder.
- Props of type "turn a default behavior off" are named `withoutX` (`withoutDelay`).
  Follow that convention when adding one.
- Imports are auto-grouped and alphabetized by `import-x/order`, and JSX props are
  sorted by `react/jsx-sort-props`. Run `yarn lint:fix` rather than sorting by hand.
- Don't write explanatory comments that restate the code. Comment only what
  cannot be inferred: a lint rule disabled and why, or a non-obvious framework
  constraint.

### Promises

`@typescript-eslint/no-floating-promises` is an error. A fire-and-forget promise
must be marked with `void`:

```ts
void queryClient.invalidateQueries({ queryKey: queryKeys.user.me });
```

Async handlers on JSX props (`onSubmit={handleSubmit(login)}`) are allowed —
`no-misused-promises` runs with `checksVoidReturn: { attributes: false }`.

### Intentionally unused arguments

Prefix with `_` — `no-unused-vars` runs with `argsIgnorePattern: '^_'`. Use it
when a signature requires a parameter the implementation does not consume yet
(as in the mocked stubs in `services/api/auth.ts`). Do not delete the parameter.

## State of the repo

All four verification commands (`typecheck`, `lint`, `test`, `build`) are green.
Keep them that way.

`yarn lint` runs with `--max-warnings 0`, so any warning fails it. Fix the
underlying cause rather than silencing the rule.
