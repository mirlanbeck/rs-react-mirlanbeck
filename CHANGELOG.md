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

## 2026-12-21 — Characters list with pagination (Feature 3)

- **Did:** Student added `fetchCharacters` (src/api/characters.ts) with typed `Character` / `CharactersResponse` (`status` narrowed to `'Alive' | 'Dead' | 'unknown'`); an API 404 returns `null`, other non-OK statuses throw. Added the `useCharacters(page, search)` hook: fetch in `useEffect`, `AbortController` cleanup, results stored with a `page|search` key so a stale result shows as loading. `CharactersPage` reads `page`/`search` with `useSearchParams`; a missing or invalid `page` redirects with `<Navigate replace>` to `?page=1` (other params kept). `Pagination` renders Previous/Next as `<Link>`s built by `getPageHref`, which keeps `search`. "Nothing found" shows "Go to the first page" (keeps search) when page > 1, otherwise "Clear search". After review: About test checks the page heading, tests added for 404 and "Clear search", util tests moved to src/utils/pagination.test.ts. Lint, format, typecheck pass; 11 tests, coverage 98% statements / 94% branches. Decisions logged after implementation.
- **Options considered:** Where fetching lives: inline `useEffect` vs a custom hook. Paging: `<Link to="?page=N">` vs `setSearchParams` in a handler. Invalid `page`: redirect to page 1 (`replace` vs push) vs error vs silent clamp. API 404: "nothing found" vs error. Response typing: type assertion vs runtime validation (zod / type guard). Criteria: URL as the single source of truth, back/forward behavior, keeping `search` while paging, testability, stale responses. Reading: docs/router.md → `useSearchParams`, `Link`, `Navigate`.
- **Decision & justification:**
  - Custom hook: the component only renders; the loading and abort logic can be reused for the details and is easy to mock in tests.
  - API 404 → "Nothing found": the Rick & Morty API answers 404 when the page is out of range or the search matches nothing. For the user that is an empty result, not a failure.
  - `<Navigate replace>` for invalid page: the task requires `?page` to always be in the URL; `replace` fixes the address without breaking the Back button.
  - `<Link>` instead of `setSearchParams`: changing the page changes the URL, so it is navigation. A link can be opened in a new tab and is understood correctly by keyboard and screen readers.
  - `as CharactersResponse` without runtime validation: the API is public and stable; zod or a type guard would be extra scope for this task. `status` narrowed to a union for autocomplete and checked comparisons.
  - "Nothing found" links: on page > 1 keep the search and go to page 1; on page 1 offer "Clear search", otherwise the user would see "Nothing found" again.
- **Concepts explained:** race conditions and aborting in effect cleanup; `replace` vs push in history; type assertion vs runtime validation. Student explained back: `key` in the effect deps is derived from `page`/`search`, so it adds no extra runs; it stays because the effect uses it and exhaustive-deps requires it. A test for About must assert the page's own content, not the always-visible nav.
- **TODO:** check editor format-on-save vs oxfmt (formatting broke twice); search control with page reset (Feature 5); details route (Feature 4).

## 2026-12-21 — Search control (Feature 5)

- **Did:** Decision only, no code yet.
- **Options considered:** When search reaches the URL: on submit (Enter/button) vs on every keystroke (optionally debounced). How the URL is updated: `setSearchParams` vs `<Form>`/`navigate`; `replace` vs push. Criteria: number of API requests, Back button behavior after typing, guaranteed reset to `page=1`, direct visit with `?search=` keeping the input text. Reading: docs/router.md → `useSearchParams`, Hooks.
- **Decision & justification:**
  - Debounced input (400 ms) plus immediate search on Enter: one API request after the user pauses typing instead of one per letter, and Enter is optional.
  - `setSearchParams` with `replace`: `<Form>` needs data mode; `replace` avoids a history entry per letter. Params are rebuilt as `{ page: '1', search }`, so the page always resets to 1. The input's initial value comes from the URL, so a shared `?search=` link keeps the text.
- **Concepts explained:** —
- **TODO:** answer edge cases before coding: what `replace` does to the pre-search entry; keeping the input in sync when the URL changes from outside (Back, "Clear search", nav link); a pending debounce when Enter is pressed and on unmount.

## 2026-12-21 — Search control implemented (Feature 5)

- **Did:** Student added `useDebouncedSearch` (field state, 400 ms debounce via effect cleanup, `applyNow` for Enter/button) and `SearchForm` (`<search>` landmark, `type="search"`, `aria-label`). Params are rebuilt as `{ page: '1', search }`; an empty search removes the param. After review: the first search is a push and later edits are a replace (`replace: urlSearch !== ''`), so Back returns to the pre-search page; the URL search is trimmed, so a link like `?page=3&search=%20rick` no longer resets the page by itself. Tests: debounce, Enter, clearing, field sync after "Clear search", history after first search, spaces in the link. Lint, format, typecheck pass; 17 tests, coverage 98.8% statements / 93% branches.
- **Options considered:** see the decision entry above. After review: always `replace` vs push for the first search and replace after it.
- **Decision & justification:** Push for the first search, replace after it: with `replace` only, the pre-search entry (`?page=3`) was lost; edits after the first search still don't add an entry per letter. Trim the URL value: otherwise a shared link with spaces reset the page after 400 ms without any typing.
- **Concepts explained:** syncing state with a changing value during render (store the previous value and compare) instead of an effect; effect cleanup order when dependencies change; push vs replace in history. Student explained back: on Enter, `setSearchParams` changes the URL, `urlSearch` changes, cleanup of the old effect clears the timer, and the new effect exits because `trimmed === urlSearch`.
- **Follow-up:** Student added `parseSearch` in src/utils/pagination.ts, so the page and the search hook read `?search=` the same way (trimmed). Before, the field showed `rick` while the request used ` rick`.
- **Follow-up:** Tests split by feature: shared helpers in src/test/test-utils.tsx, tests next to the code they cover (CharactersPage.test.tsx, SearchForm.test.tsx, pagination.test.ts), App.test.tsx only for routes.

## 2026-12-21 — Test organization

- **Did:** Split tests next to the code: `CharactersPage.test.tsx`, `SearchForm.test.tsx`, `CharacterDetails.test.tsx`, `pagination.test.ts`; shared helpers in `src/test/test-utils.tsx`; `App.test.tsx` only for routes (About, 404). Excluded `src/test/**` from coverage.
- **Decision & justification:** Tests are integration tests (full app + router + mocked `fetch`) grouped by feature: they catch wiring bugs (URL → request → list). Helpers excluded from coverage so the number reflects app code only.

## 2026-12-21 — Master-detail via Outlet (Feature 4)

- **Did:** Tests first (10 of 11 new tests failing), then code. Route `character/:id` nested in `/`, `CharacterDetails` rendered via `Outlet` beside the list; `fetchCharacter`, `useCharacter`, generic `useFetch`, `parseId`. All 30 tests pass, coverage 99%. Implementation drafted with AI help at my request (deadline); I reviewed and integrated it.
- **Options considered:** separate hook vs generic hook vs fetch in component; `Link` vs `navigate(-1)` for close; keep vs close details on page/search change; invalid id: message vs 404 page vs redirect.
- **Decision & justification:**
  - Generic `useFetch<T>(key, load)`: abort + stale-response logic written once; `T` inferred from `load`, no `any`.
  - Open and close with `Link` keeping `page`/`search`: `navigate(-1)` would leave the site after a direct link.
  - First opened card pushes, switching cards replaces: 10 cards = one history entry.
  - Details close on page change and new search: the selected character may not be in the new list.
  - Invalid id → "Character not found" inside the panel: unlike `page`, an id has no sensible default; the list keeps working.
  - Missing `page` on `/character/5` → redirect keeps the pathname: `?page` always in the URL without closing details.
- **Concepts explained:** `useEffectEvent` in `useFetch`: `load` is a new function every render, so as a dependency it would re-run the effect after each render (fetch → setState → render → new load → fetch…, an endless request loop); `useEffectEvent` always calls the latest `load` without being a dependency, so the effect re-runs only when `key` changes.
- **TODO:** E2E specs (Feature 9): pagination, open/close details, search, 404.

## 2026-12-21 — Styling

- **Did:** Student added CSS Modules per component (RootLayout, CharactersPage, CharacterDetails, Pagination, SearchForm, InfoPage for About/404) and a global `src/index.css` imported in main.tsx. List rendered as a card grid (`CharacterCard`) with a status dot; the selected card is highlighted and its link gets `aria-current`. Header with logo; "Characters" nav link stays active while details are open. Lint, format, typecheck pass; 30 tests pass.
- **Options considered:** not discussed in this session (student's own choice).
- **Decision & justification:** CSS Modules (built into Vite, scoped class names, no new dependency) + global index.css for variables and theme; no component libraries.
- **Concepts explained:** —
- **TODO:** —

## 2026-12-22 — E2E scope & structure (Feature 9)

- **Did:** Decision only, no code yet.
- **Options considered:** Page Object vs inline locators; one vs several spec files; real Rick & Morty API vs `page.route()` mocks; mock as a helper function vs a Playwright fixture (`test.extend`). Criteria: selector duplication, cost of markup changes, readability, stability, how precise assertions can be. Reading: Playwright docs → Page Object Models, Locators, Mock APIs.
- **Decision & justification:**
  - Inline locators, no Page Object: Page Object pays off when the same screens are used in dozens of tests; here it adds a layer to maintain with little benefit. A test reads in full (`getByRole('link', { name: 'Next' })` + URL check) without jumping to another file. Locators are by role and visible text, not CSS classes, so markup changes don't break them — the stability Page Object is usually introduced for.
  - API mocked with `page.route` and test data: the real API can be unavailable and rate-limits requests (I saw "Something went wrong" while testing in the browser), and its data can change. Mocks make tests stable in CI and let me trigger 404 and an empty search on demand, which the real API can't do.
  - E2E API mock is a Playwright fixture (`test.extend`, `auto: true`) in `e2e/fixtures.ts`: every test gets the mocked API without calling anything, and a test can override responses (e.g. 404) through the `api` fixture. Specs import `test`/`expect` from `./fixtures`.
  - 6 small specs, 1–3 tests each (4 required journeys + 2 for the deploy requirement):
    - `pagination.spec.ts`: `/` → list and "Page 1 of 3", URL `/?page=1`; Next → page 2, URL `/?page=2`; browser Back → page 1.
    - `details.spec.ts`: click a name → details panel beside the list, URL `/character/1?page=1`; Close → panel gone, URL `/?page=1`.
    - `search.spec.ts`: on `/?page=2` type "rick" → only Rick characters, URL `/?page=1&search=rick`; "zzzz" + Enter → "Nothing found", URL `/?page=1&search=zzzz`.
    - `not-found.spec.ts`: `/qwerty` → "Page not found"; "Back to main page" → list, URL `/?page=1`.
    - `navigation.spec.ts`: About in the menu → "About the author" and the RS School link, URL `/about`; Characters → list, URL `/?page=1`.
    - `reload.spec.ts`: open `/character/1?page=2` and reload → details and page 2 stay, URL unchanged; same for `/about`.
- **Concepts explained:** Playwright fixture (`test.extend`) vs a plain helper function.
- **TODO:** write the specs; remove `e2e/example.spec.ts`. `reload.spec.ts` runs against `vite preview`, which has its own SPA fallback — the deploy host's fallback must still be checked on the live URL.

## 2026-12-22 — E2E specs implemented (Feature 9)

- **Did:** Student wrote `e2e/fixtures.ts` (auto fixture: `page.route` mock of the list, details and avatar images; 25 test characters, 10 per page; `api.listStatus` override) and 7 specs, 11 tests: pagination (Next/Previous, browser Back), details (open beside the list, Close keeps the query, unknown id), search (debounced filter resets page, "Nothing found" + Clear search), 404 with a link back, navigation menu, reload on nested URLs, API error. Removed `e2e/example.spec.ts`. After review: `e2e` added to tsconfig `include` (Playwright strips types without checking them); unused `detailStatus` override removed; API-error test moved from `not-found.spec.ts` to its own `errors.spec.ts`. All 11 E2E tests pass headless against `pnpm build && pnpm preview`; lint, format, typecheck, 30 unit tests pass.
- **Options considered:** see the decision entry above. After review: tsconfig `include` vs a separate tsconfig for e2e; test the details override vs remove it.
- **Decision & justification:**
  - `e2e` in the shared tsconfig `include`: simpler.
  - `detailStatus` removed: no test used it, and unit tests already cover the 500 for details.
- **Concepts explained:** `exact: true` in locators: without it the name matches as a case-insensitive substring, so `'Characters'` also finds the "Character Catalog" logo (student explained); Playwright strict mode fails an action when a locator matches more than one element. The shared tsconfig includes `vitest/globals` types, so a missing `test`/`expect` import in a spec passes `tsc` but fails at runtime.
- **TODO:** check SPA fallback on the deployed URL; CI must run `playwright install chromium`.

## 2026-12-22 — Final check, deploy fallback and favicon

- **Did:** Checked every requirement in TASK.md: lint, format and build pass; 30 unit tests, coverage 99.2% statements / 93.8% branches; 11 E2E tests pass headless against the built app; CI green; no `any`, `ts-ignore`, class components or `window.location`. Closed the previous TODO: the live URL `/routing/character/1?page=2` opens the list with the details panel (GitHub Pages serves `404.html` as the SPA fallback), and CI already runs `playwright install --with-deps chromium`. PR description rewritten in the RS School format (criteria, penalties, key decisions) and the PR marked ready for review. Added `public/favicon.png` (same green sphere as the header logo) and `<link rel="icon">` in index.html: without the tag the browser requested `/favicon.ico` from the domain root and got 404. Removed a second icon link to a missing `favicon.svg`; fixed indentation in index.html with `pnpm format:fix`.
- **Options considered:** favicon format PNG vs JPG; criterion: transparency around a round icon.
- **Decision & justification:** PNG, proposed by the AI at the student's request (JPG has no transparency, a round icon would sit on a white square); the student accepted it. Path starts with `/` so Vite prefixes it with `base` at build time (`/rs-react-mirlanbeck/routing/favicon.png`).
- **Concepts explained:** why GitHub Pages answers nested URLs with HTTP 404 but the app still renders; the browser's default `/favicon.ico` request; Vite rewriting absolute paths in index.html with `base`.
- **TODO:** student to explain what breaks with a relative `href="favicon.png"` on `/character/1`; configure the editor's format-on-save to match oxfmt (indentation broke again in index.html); add a screenshot to the PR and check the deadline date there.
