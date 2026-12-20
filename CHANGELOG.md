# Decision log — Character Catalog (Task 2)

## 2026-12-19 — Router choice and routing mode

- **Did:** Decision only, no code yet. Feature 1 (project setup) checked: it comes with the starter and passes lint, format and typecheck.
- **Options considered:** React Router vs TanStack Router. Criteria: API needed (nested layouts, params, search params), data-loading model, learning/bundle cost, type safety for URL params without `any`, pairing with later state/query libraries. For React Router: declarative vs data mode. Criteria: where loading/error state lives, testability. Reading: docs/router.md (Getting Started, API Reference, Basic Routing), TanStack Router official docs.
- **Decision & justification:** React Router, declarative mode. At my level I want to solidify the core concepts of routing and hooks first; React Router has more learning materials and simpler testing. TanStack Router would give stronger type safety from the start, but I'd rather master React Router first and learn TanStack later.
- **Concepts explained:** what declarative vs data mode means (`<Routes>`/`<Route>` with fetching in components vs `createBrowserRouter` + loaders/`useLoaderData`/`errorElement`); TanStack Router's typed, schema-validated search params. Student explained back: in declarative mode the detail loading state lives in the detail component, and a `useEffect` that depends on the `id` from the URL triggers the fetch.
- **TODO:** URL schema decision (page / search / selected detail); unit-test and E2E strategy, later.

## 2026-12-19 — Router setup and nested layout (Feature 2)

- **Did:** Student wrapped `<App />` in `<BrowserRouter>` in main.tsx; `App` declares `<Routes>`; `RootLayout` (nav with `NavLink` + `<Outlet />`) is a pathless layout route; child routes: `/` → CharactersPage, `about` → AboutPage, `*` → NotFoundPage. Student fixed formatting in AboutPage.tsx and rewrote the starter smoke test: `App` is now rendered inside `<MemoryRouter initialEntries={['/']}>` and the test asserts the characters page heading. Lint, format, typecheck and unit tests pass.
- **Options considered:** App as both route config and layout vs a separate layout component used as a parent route `element`. For tests: `BrowserRouter` (reads the real browser URL) vs `MemoryRouter` (initial URL set in the test). Reading: docs/router.md → Routing (nested/layout routes), Outlet, API Reference.
- **Decision & justification:** Separate `RootLayout` as a pathless parent route, 404 nested inside the layout; `MemoryRouter` in tests. 404 inside the layout: the header and nav stay visible, so the user can go wherever they need right away. The list uses `path="/"` rather than `index`, because an index route can't have children and the list needs a child details route rendered through the `Outlet` in CharactersPage, so the details show next to the list and the list doesn't disappear.
- **Concepts explained:** layout route vs route config; why the router must wrap every component that uses router hooks (cause of the `useRoutes() may be used only in the context of a <Router>` test failure); `MemoryRouter` for tests; cleanup in `useEffect` to ignore stale responses (student explained). Student explained back: `index` vs `path="/"` (an index route renders at the parent's URL and can't have children); `end` on `NavLink` (without it `/` matches every URL, so "Characters" would always be active); small commits make it easier to find a specific change, trace the cause of a bug and revert only that change.
- **TODO:** URL schema decision (page / search / details).

## 2026-12-20 — URL schema (Features 3–5)

- **Did:** Decision only, no code yet.
- **Options considered:** everything in query (`/?page=2&search=rick&details=5`), everything in path (`/2/5`), mixed (`/<path>/:id?page=2&search=rick`). Criteria: shareable/bookmarkable links, back/forward behavior, page always in the URL, search resets page to 1, invalid values like `?page=abc`. Reading: docs/router.md → URL values, `useSearchParams`, `useParams`.
- **Decision & justification:** Mixed: `/character/:id?page=N&search=…`. Feature 4 explicitly requires the details to be a route with a param rendered through an `Outlet`, so the id has to be in the path. `page` and `search` are in query params because they are list state (filter and pagination), not a separate resource.
- **Concepts explained:** path params (`useParams`) vs query params (`useSearchParams`); resource vs view state in a URL.
- **TODO:** preserve the query string when opening/closing details; handling invalid `page` values.
