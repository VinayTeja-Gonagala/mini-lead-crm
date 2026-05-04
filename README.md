
# Mini Lead CRM

A small, focused single-page app for managing leads through a sales pipeline.
Built for the Superleap Frontend Intern assessment.

> **Scope:** Level 1 (Core CRUD UI + Status Rules) is fully implemented and polished.
> The codebase is structured so Levels 2 (Kanban) and 3 (bulk + virtualization)
> drop in cleanly — see [Architecture](#architecture).

---

## Quick start

```bash
npm install

# runs Vite (5173) + json-server (4000) together
npm start
```

Then open http://localhost:5173.

If you prefer two terminals:

```bash
npm run mock   # json-server on :4000 watching db.json
npm run dev    # Vite dev server on :5173 (proxies /api -> :4000)
```

Build:

```bash
npm run build
npm run preview
```

---

## Tech stack & why

| Concern         | Choice                              | Why                                                                                                            |
| --------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Framework       | **React 18 + TypeScript + Vite**    | Fast dev loop, strong types, no SSR needed for an SPA.                                                         |
| Routing         | **React Router v6**                 | Battle-tested, supports deep-linkable nested routes (`/leads/:id/edit`).                                       |
| Server state    | **TanStack Query**                  | Cache + loading/error states + optimistic updates without inventing my own reducer. Makes async first-class.   |
| Form state      | **React Hook Form**                 | Minimal re-renders, easy inline validation, `mode: "onChange"` lets us disable submit when invalid.            |
| Styling         | **Tailwind CSS**                    | Lets me ship a consistent, accessible UI quickly without a full component library — components stay my own.    |
| Mock API        | **json-server**                     | One command, real HTTP semantics (status codes, latency via `--delay`). The frontend talks to it through `/api`. |
| Drag & drop     | _not yet — slot reserved_           | Will use `@dnd-kit` for the Kanban level — small, accessible, modern.                                          |

I deliberately did **not** add Redux/Zustand/MSW/Zod — TanStack Query already
owns server state, React Router owns URL state, RHF owns form state. There was
no third bucket large enough to justify another dependency.

---

## Architecture

```
src/
  components/
    ui/              ← presentational primitives (Button, Input, Modal, Toast…)
    AppLayout.tsx    ← top-level shell + navigation
  features/
    leads/
      api/           ← thin HTTP client (leadsApi.ts)
      hooks/         ← TanStack Query hooks (useLeads, useLead, mutations)
      components/    ← lead-specific UI (table, filters, form, status actions)
      pages/         ← route-level components
      utils/         ← statusTransitions, validation, format
      types.ts       ← Lead, LeadStatus, inputs
  routes/router.tsx  ← route table
  lib/               ← cross-cutting utilities (http, queryClient, cn)
```

**Three kinds of state, each with one owner:**

1. **Server state** — TanStack Query (`useLeads`, `useLead`, mutations). All
   fetches go through one `http` helper that throws `ApiError` on non-2xx, so
   every page can render an error state from `error.message` without sniffing
   raw responses.
2. **URL state** — search, status filter, route params. `useLeadFilters` is the
   single source of truth and returns helpers that write back to the
   `URLSearchParams` so views are deep-linkable and shareable.
3. **Form state** — React Hook Form, scoped to `<LeadForm/>`. The page passes
   submit/cancel handlers and a `serverError`; the form owns nothing else.

No global UI state, no prop drilling beyond one level. Components are
single-purpose: `LeadStatusBadge`, `StatusActions`, `LeadTable`,
`DeleteLeadDialog`, `LeadForm`.

### Status rules (the important bit)

The whole pipeline lives in **one** function:

```ts
// src/features/leads/utils/statusTransitions.ts
getValidTransitions("NEW")        // -> ["CONTACTED", "LOST"]
getValidTransitions("CONTACTED")  // -> ["QUALIFIED", "LOST"]
getValidTransitions("QUALIFIED")  // -> ["CONVERTED", "LOST"]
getValidTransitions("CONVERTED")  // -> []
getValidTransitions("LOST")       // -> []
```

`<StatusActions/>` renders **only** the buttons returned by this function. For
terminal states it renders a small "Locked" badge instead. There is no
"disabled invalid button" — invalid actions are not in the DOM. The same
helper is used everywhere status decisions are made, so the rules can never
drift between views (and the future Kanban can validate drops with the
same `canTransition` helper).

### Async UX

- Every query renders **loading**, **empty**, and **error** states.
- Every mutation has explicit `isPending` (button spinner + disabled), surfaces
  server errors through a toast _and_ inline message (form), and never swallows
  failures.
- **Delete** is optimistic: the row disappears immediately and is restored if
  the request fails (`onMutate` / `onError` rollback in `useDeleteLead`).
- **Create / update / status change** use a clear loading state rather than
  optimism — they're cheap and the snap-back UX on a failed status change is
  worse than a 250 ms spinner.

### Accessibility

Semantic HTML (`<table>`, `<button>`, `<label htmlFor>`), visible focus rings
via a `focus-ring` utility class, ESC-to-close + body scroll-lock on the modal,
`role="alert"` on error messages, and `aria-live="polite"` on the toast region.

---

## Future improvements (next week)

- **Level 2 — Kanban (`/board`)** with `@dnd-kit`. Reuse `canTransition` to
  reject invalid drops _before_ the API call; reuse `useUpdateLead` for the
  optimistic move. Filters/search persist via the same URL params.
- **Level 3** — virtualize the list with `@tanstack/react-virtual` once row
  count > a few hundred; add row checkboxes + a bulk-action bar that only
  shows transitions valid for _every_ selected lead (using the existing helper).
- **Sort** by name / updated\_at, exposed as a URL param.
- **Concurrent edits** — switch to `PUT` with an `If-Match: updated_at` header
  (or a version field) and show a "this lead changed elsewhere" reconcile
  prompt instead of silent overwrites.
- **Offline** — queue mutations in IndexedDB and replay; mark optimistic rows
  visually until confirmed.
- Tests: a few Vitest + React Testing Library tests around
  `getValidTransitions`, the form's validation, and the optimistic delete
  rollback.

---

## AI usage note

I used an AI assistant to scaffold boilerplate (Vite/Tailwind/RHF wiring,
seed data) and to draft Tailwind class strings, then rewrote the parts that
mattered: the `getValidTransitions` table (small enough that I wanted to own
it line-for-line), the optimistic-delete `onMutate`/`onError` flow, the
`useLeadFilters` URL contract, and the `StatusActions` "render-only-valid"
behaviour. I rejected suggestions that pulled in extra dependencies (Zod,
Radix, a toast library) because the surface area didn't justify them, and I
trimmed generated comments down to the ones that explain a non-obvious
decision. I'm comfortable explaining every line.

