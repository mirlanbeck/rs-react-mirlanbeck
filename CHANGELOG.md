# Decision log — Mini-shop (Task 3)

## 2026-12-27 — Store shape: derived cart totals

- **Did:** No code yet. Covered the core state-management concepts and decided how cart totals are modelled.
- **Options considered:** Store `total` / item count as fields in the store vs derive them from cart items via selectors. Criteria: single source of truth, risk of values getting out of sync. Reading: `docs/state-management.md`.
- **Decision & justification:** Derive totals and item count with selectors — "otherwise `total` has to be updated everywhere; it's easy to forget one place and get a bug."
- **Concepts explained:** global store vs `useState` + props; selectors (subscribing to a slice of state, re-render only when the selected value changes, computing derived values); derived state; immutability and reference comparison (`===`); Immer in Redux Toolkit vs manual copies in Zustand; what a cart flyout is (Feature 4).
- **TODO:** State library choice (Redux Toolkit vs Zustand) is still open: the student is first building an understanding of the shared concepts. Unresolved (not student's call yet).

## 2026-12-27 — State library: Redux Toolkit

- **Did:** No code yet. Chose the state library (resolves the open TODO above).
- **Options considered:** Redux Toolkit vs Zustand. Criteria: how changes flow (`dispatch(action)` → reducer vs a direct call → `set`), immutability (Immer vs manual copies), traceability (action log + Redux DevTools out of the box vs opt-in), amount of code and concepts, selective subscriptions via selectors, pairing with Task 4 (RTK Query vs TanStack Query). Reading: `docs/state-management.md` → _Theory_, _Questions to weigh_.
- **Decision & justification:** Redux Toolkit — "even if the code isn't shorter, Redux gives the code transparency and structure. RTK Query comes in the Redux store."
- **Concepts explained:** shallow vs deep copy (`[...arr]` keeps the same inner objects); immutable update of one item with `map` + object spread (the student wrote it); Immer only applies inside `createSlice` reducers; the action → reducer flow vs a direct `set` call; the action log as an audit trail.
- **TODO:** Store shape: cart item as `id` + `quantity` vs a copy of the product + `quantity`.

## 2026-12-27 — Store shape: cart item

- **Did:** No code yet. Decided what a cart item holds and where product data comes from (resolves the open TODO above).
- **Options considered:** A — cart item as `{ id, quantity }`, with product data looked up in the products list by `id`; B — a copy of the product (`title`, `price`, `image`) + `quantity`. Criteria: what the flyout needs to render, what it can show right after a reload while products are still loading, single source of truth, what happens when the API changes a price. Reading: `docs/state-management.md` (Redux Toolkit resources).
- **Decision & justification:** Option A, `{ id, quantity }` — "in B the price can diverge; following Redux's single-source-of-truth principle, product data should live only in the products list." Data source: FakeStore API — "the API recommended for this task."
- **Concepts explained:** what a cart item (cart position) is; duplicated data vs a reference by `id`; the trade-off of A: item count is available immediately after a reload, but names, prices and the total only appear once products have loaded.
- **TODO:** Flyout loading state while products load after a reload; handle a cart `id` missing from the products list; decide how products are fetched and stored in Redux Toolkit.

## 2026-12-27 — Products: fetching and storage

- **Did:** No code yet. Decided how products are loaded and where they live (resolves the "how products are fetched" TODO above).
- **Options considered:** A — `createAsyncThunk` + a products slice (`items`, `status`, `error`); B — RTK Query (`createApi`) now; C — `fetch` in a component with `useEffect` + `useState`, outside the store. Criteria: who needs products (the flyout looks up names and prices by `id`), who manages loading and error flags, what Task 3 practises vs Task 4 (RTK Query), how the API is mocked in tests. Reading: `docs/state-management.md` → _Redux Toolkit Resources_.
- **Decision & justification:** Option A, `createAsyncThunk` + a products slice — "to understand async actions and loading statuses."
- **Concepts explained:** the `localStorage` cart holds only `{ id, quantity }`, not product data; why option C leaves the flyout without product data (local state, prop drilling); the `pending` / `fulfilled` / `rejected` actions and `extraReducers`; RTK Query cache deduplication; mocking `fetch` (`vi.fn()` / MSW) in unit tests and `page.route` in E2E tests; testing a reducer directly with a `fulfilled` action.
- **TODO:** Write the types (`Product`, `CartItem`, products and cart slice state). Still open: Context vs store rationale (theme), how the cart persists to `localStorage`, router, testing strategy, E2E scope.

## 2026-12-27 — Types and slice order

- **Did:** The student wrote `src/types.ts` over several review rounds: `Product`, `CartItem` (`{ id, quantity }`), `ListState` (`items: Product[]`, `status: 'idle' | 'loading' | 'succeeded' | 'failed'`, `error: string | null`) and `CartState` (`items: CartItem[]`, no stored total). `tsc` passes. Set up the Oxc VS Code extension and format-on-save.
- **Options considered:** Slice order: cart first (synchronous reducers only) vs products first (`createAsyncThunk` + `extraReducers`). Criteria: simple vs harder concept first, which slice can be checked without the other, what shows on screen sooner. Reading: Redux Toolkit docs on `createSlice` and `createAsyncThunk` (via `docs/state-management.md`).
- **Decision & justification:** Products slice first — "the cart's data comes from the products later."
- **Concepts explained:** `export` and module scope; a single value vs an array type (`Product` vs `Product[]`); literal types (`""`, `" "`) vs `string`; `string | null` for "no error" (explicit and checked by TypeScript); optional fields (`?`) and the `undefined` checks they force; the `<Domain>State` naming convention, and state vs status; the derived-total decision reflected in `CartState`; `pnpm format` (check only) vs `pnpm format:fix`.
- **TODO:** Install `@reduxjs/toolkit` and `react-redux`; write the products slice and its thunk.

## 2026-12-28 — Products slice: thunk and extraReducers

- **Did:** The student wrote `src/features/products/productsSlice.ts`: the `fetchAllProducts` thunk (`'products/fetchAllProducts'`, throws on a non-OK response) and `extraReducers` with three `addCase` handlers. Fixed over several review rounds: `state.error.message` → `action.error.message`; `undefined` → `string | null` via `?? 'Unknown error'`; `pending` now clears `error`; `'null'` (a string) → `null`. The slice object is exported as default. `tsc` and `pnpm lint` pass.
- **Options considered:** State transitions per lifecycle action. For each of `pending` / `fulfilled` / `rejected`, what happens to `status`, `error` and `items`; specifically, on `rejected`, keep the previously loaded `items` or clear them. Criteria: a reducer only changes the fields it assigns (untouched fields keep their previous value); the "error → retry → success" scenario; what the user sees after a failed reload. Reading: Redux Toolkit docs, `createSlice` → `extraReducers` and `createAsyncThunk` → promise lifecycle actions (via `docs/state-management.md`).
- **Decision & justification:** `pending` → `loading`, clear `error`; `fulfilled` → `succeeded`, replace `items`; `rejected` → `failed`, store the message, keep `items` — "so the user still sees the old products."
- **Concepts explained:** why thunk actions go in `extraReducers` and not `reducers`; the builder callback and `addCase` chaining; where `action` exists (only inside a case reducer, not at the `createSlice` config level); `action.payload` vs `action.error.message`; the `??` operator; `null` vs the string `'null'`; type vs value (`ListState` vs `error: null`); `createSlice` input (`reducers`, `extraReducers`) vs output (`name`, `reducer`, `actions`); `name` is the action-type prefix, while `reducer` is the function the store needs; why `status` exists alongside `items` — in the student's words: "without `status` you can't tell loading from an empty list."
- **TODO:** Decide where `.reducer` is taken (`export default productSlice.reducer` vs in the store file). Next step: store (`configureStore`) or a reducer unit test.

## 2026-12-28 — Slice export and store plan

- **Did:** The student changed the slice's default export to `productSlice.reducer` (`fetchAllProducts` stays a named export). `tsc` and `pnpm lint` pass. Planned the store; no store code yet.
- **Options considered:** Export: `export default productSlice.reducer` vs export the whole slice and take `.reducer` in the store file. Criterion: what the store file receives (a ready reducer function vs the slice object it has to reach into); named exports (`actions`, selectors, the thunk) work alongside either default export. Store location: inside `features/products/` vs app level (`src/app/store.ts` or `src/store.ts`). Criterion: does the store belong to one feature or to the whole app (products and cart both plug into it). Reducer key: what the key in `configureStore({ reducer })` becomes in state. Reading: Redux Toolkit TypeScript Quick Start (via `docs/state-management.md` → _Redux Toolkit Resources_).
- **Decision & justification:** Export the reducer: "the store gets a ready reducer function." Store at `src/app/store.ts`: "the store is for the whole app." Reducer key `products`, so components read `state.products.items`.
- **Concepts explained:** default vs named exports (the importer names a default import; named imports must match); one default export plus any number of named exports in a file; the `reducer` key becomes the state key, and why it usually matches the slice `name`; `RootState` and `AppDispatch`, inferred from the store. `ReturnType`, in the student's words: "it takes the type of what `getState` returns." `<Provider store={store}>` from `react-redux` wraps the app root in `main.tsx`.
- **TODO:** Write `src/app/store.ts` (`configureStore`, `RootState`, `AppDispatch`); add `Provider` in `src/main.tsx`; typed hooks `useAppDispatch` / `useAppSelector`.
