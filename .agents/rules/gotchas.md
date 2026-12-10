---
trigger: model_decision
description: "Decisions already made in this Next.js app: route guards in proxy.ts, Cache Components and ClientOnly, dynamic [id] routes, zero-FOUC dark mode, session cookies, token refresh, error boundaries, API errors, the TypeScript pin, 'use client' placement, icons across the server/client boundary and the AGENTS.md block next dev writes. Read before touching routing, auth, dark mode or dependencies."
---

# Gotchas

Traps in this project that cost real debugging time. Each one is a decision
already made — do not undo it without reading why.

## Optimistic route guards (`src/proxy.ts`) and `src/app/page.tsx`

Next.js 16 replaces `middleware.ts` with `src/proxy.ts` exporting `proxy: NextProxy`.

`proxy.ts` performs **optimistic** cookie-existence checks (`accessToken` or
`refreshToken`):

- Authenticated user on an auth route (`/login`) → redirected to `/home`
- Unauthenticated user on a protected route → redirected to `/login?redirect=…`
  (except `/`, which redirects cleanly to `/login`)

`src/app/page.tsx` stays a pure dispatcher (`redirect(HOME_ROUTE)`). Never turn
`app/page.tsx` into a screen.

## Cache Components, Partial Prefetching & `<ClientOnly>`

`next.config.ts` enables both `cacheComponents: true` and
`experimental.partialPrefetching: true` (the Next.js 16.4 caching model).

Under this model, reading `cookies()` inside a Server Component opts that tree
out of static shell prerendering unless wrapped in `<Suspense>`, and reading
browser-only state during SSR causes hydration mismatches.

Instead:

1. Layouts (`app/layout.tsx`, `app/(main)/layout.tsx`) stay static and
   prerenderable — **never** wrap a layout in `<ClientOnly>`.
2. Authenticated pages (`app/(main)/home/page.tsx`) wrap their screen component
   in `<ClientOnly>`, so Next.js prerenders the static layout shell instantly
   and mounts the user-dependent client screen cleanly after hydration.

### Dynamic routes (`[id]/page.tsx`)

Under `cacheComponents`, a dynamic param not listed by `generateStaticParams`
is runtime data. A `page.tsx` that does `await params` outside `<Suspense>`
fails `next build` ("blocking-prerender-dynamic", verified with this setup).
Keep the authenticated dynamic page static and read the param on the client:

```tsx
// app/(main)/projects/[id]/page.tsx — no params, no async
const ProjectPage = () => (
  <ClientOnly>
    <Project />
  </ClientOnly>
);

// components/screens/main/projects/[id]/index.tsx
('use client');
const Project = () => {
  const { id } = useParams<{ id: string }>();
  // …
};
```

The screen mirror keeps the brackets (`screens/main/projects/[id]`), and
`local/screen-boundaries` treats `[id]` as a route segment.

## Zero-FOUC dark mode & `useSyncExternalStore`

React Compiler is enabled (`reactCompiler: true`), and
`react-hooks/set-state-in-effect` warns whenever `setState` runs synchronously
inside `useEffect` (the old `const [mounted, setMounted] = useState(false)`
anti-pattern).

- **Initial paint:** `app/layout.tsx` injects a synchronous inline `<script>` in
  `<head>` that reads `localStorage.getItem(STORAGE_KEYS.theme)` (falling back
  to `prefers-color-scheme: dark`) and sets `.dark` + `style.colorScheme` on
  `<html>` before first paint (`suppressHydrationWarning` on `<html>`).
- **Hydration & theme state:** `useTheme`, `ClientOnly`, `ModalBackdrop`, and
  `AuthContext` all read client state via `useSyncExternalStore` with a safe
  server snapshot (`false`). Keep that pattern whenever bridging browser-only
  APIs to React 19.

## Session cookies and "Manter-me conectado"

`session.start` always stores **both** tokens. The checkbox only decides their
lifetime: persistent cookies (30 days, matching the API's
`REFRESH_TOKEN_TTL_DAYS`) or browser-session cookies. Dropping the refresh token
of a non-persistent login would log the user out when the 15-minute access
token expires.

Each refresh returns a new pair (the API rotates refresh tokens), so
`session.rotate` rewrites both cookies keeping the original choice, read from
the `persistSession` cookie. Never call `session.start(data, true)` on refresh:
it would silently turn a browser-session login into a 30-day one.

## Token refresh is deduplicated

`src/services/http.ts` shares a single module-level `refreshPromise` across
concurrent `401` responses. When multiple requests fail simultaneously with an
expired access token, they all await the same refresh call instead of firing
parallel refresh requests — preventing refresh-token rotation stampedes that
would otherwise log the user out.

When refresh fails (or no refresh token exists), `session.end()` clears cookies
and redirects to `/login`.

`PUBLIC_URLS` in `http.ts` lists the auth routes that must never carry the
`Authorization` header nor trigger a refresh on `401`. A `401` from
`/auth/login` means wrong credentials, and one from `/auth/refresh` retried
through the refresh would wait on its own promise forever.

## Error boundaries in Next.js 16.4

`src/app/error.tsx` and `src/app/global-error.tsx` receive
`{ error, retry }: { error: unknown; retry: () => void }` — **not** the older
`{ error, reset }` prop from earlier Next.js versions. Check
`node_modules/next/dist/docs/01-app/01-getting-started/10-error-handling.md`
before changing error boundary signatures.

## API error messages

`handleError` (`src/utils/handleError.ts`) reads `error.response.data`, not
`error.message`. Axios's `message` is `"Request failed with status code 400"` —
showing it to the user hides what the API actually said. The API answers every
error with RFC 9457 Problem Details, and `detail` is the pt-BR message meant for
the user; a plain string body is also accepted.

A `422` also carries `errors: [{ pointer: '#/email', detail }]`.
`getFieldErrors(error)` turns it into `{ email: '…' }` so a form can call
`setError` per field instead of showing one generic modal.

`MutationCache.onError` in `src/services/queryClient.ts` pipes mutations through
`handleError` into `DefaultModal` automatically. Pass
`meta: { suppressErrorModal: true }` on a mutation only when the screen renders
its own inline error recovery, or when the failure is not the user's concern
(`useLogout` — the cookies are cleared either way).

## Why TypeScript is pinned to `~6.0.3`

TypeScript 7 (`7.x`) is published on npm as the native Go port, which drops the
JavaScript compiler API required by `typescript-eslint`'s `projectService`
(`typescript-eslint` peer range: `>=4.8.4 <6.1.0`). Keep `typescript` on
`~6.0.3` until `typescript-eslint` ships official TypeScript 7 support.

## `'use client'` lives on interactive leaf components, never on barrels

`src/components/ui/index.ts` re-exports both pure Server-compatible components
(`Icon`, `Shimmer`, `Spinner`, `Divider`, `EmptyComponent`, `ErrorText`,
`PageHeader`) and interactive Client Components (`Button`, `Input`,
`SearchInput`, `Pagination`, `ErrorState`, `Checkbox`, `CheckboxField`,
`Image`, `Switch`, `Tab`, `DefaultModal`, `ModalBackdrop`).

`EmptyComponent` and `PageHeader` take their buttons as `ReactNode` slots
(`action`, `actions`) so they stay Server-compatible; a component that takes a
callback prop (`onRetry`, `onPageChange`) is a Client Component.

Any component in `ui/` that uses React hooks (`useState`, `useEffect`,
`useController`, `useSyncExternalStore`) or interactive callbacks must declare
`'use client'` at the top of its own `index.tsx` — **never** on the barrel
`ui/index.ts`. Otherwise, importing `{ Icon } from '@/components/ui'` inside a
Server Component fails `next build` when Turbopack evaluates sibling exports in
the RSC module graph.

## Icons cross the server/client boundary as elements

A Lucide icon (`Eye`) and a custom SVG (`ClientLogoIcon`) are components, that
is, functions. A Server Component cannot pass a function as a prop to a Client
Component, so `<Button leftIcon={{ icon: Plus }} />` would fail at render when
the caller is a Server Component. That is why `Button`, `Input` and
`EmptyComponent` take icon **elements** (`leftIcon={<Icon icon={Plus} />}`):
the element is rendered where it is written and crosses the boundary as RSC
payload. Keep any new icon slot in `ui/` a `ReactNode`. Passing the component
itself is fine only between Client Components, or into a Server-compatible
component such as `Icon` (as `DefaultModal` does with its variants).

The slot sizes its icon with `[&_svg:not([class*='size-'])]:size-4`, because a
CSS width beats the `width` attribute `Icon` sets. To give one icon another
size inside a slot, pass a class: `<Icon className="size-5" icon={Plus} />`.

## Keep `<!-- BEGIN:nextjs-agent-rules -->` in `AGENTS.md`

`next dev` automatically writes and re-adds the `nextjs-agent-rules` block in
`AGENTS.md`. Deleting that block only recreates an uncommitted diff the next
time someone starts the dev server.
