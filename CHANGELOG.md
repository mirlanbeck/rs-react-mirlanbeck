# Decision log — Character Catalog (Task 2)

## 2026-12-19 — Router choice and routing mode

- **Did:** Decision only, no code yet. Feature 1 (project setup) checked: it comes with the starter and passes lint, format and typecheck.
- **Options considered:** React Router vs TanStack Router. Criteria: API needed (nested layouts, params, search params), data-loading model, learning/bundle cost, type safety for URL params without `any`, pairing with later state/query libraries. For React Router: declarative vs data mode. Criteria: where loading/error state lives, testability. Reading: docs/router.md (Getting Started, API Reference, Basic Routing), TanStack Router official docs.
- **Decision & justification:** React Router, declarative mode. At my level I want to solidify the core concepts of routing and hooks first; React Router has more learning materials and simpler testing. TanStack Router would give stronger type safety from the start, but I'd rather master React Router first and learn TanStack later.
- **Concepts explained:** what declarative vs data mode means (`<Routes>`/`<Route>` with fetching in components vs `createBrowserRouter` + loaders/`useLoaderData`/`errorElement`); TanStack Router's typed, schema-validated search params. Student explained back: in declarative mode the detail loading state lives in the detail component, and a `useEffect` that depends on the `id` from the URL triggers the fetch.
- **TODO:** URL schema decision (page / search / selected detail); unit-test and E2E strategy, later.
