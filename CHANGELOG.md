# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Tooling: MCP server approval

- **Did:** Removed `enableAllProjectMcpServers` from `.claude/settings.local.json`; Playwright stays approved by name. No app code changed.
- **Options considered:** keep blanket auto-approval vs approve servers by name.
- **Decision & justification:** Approve by name — "new servers can't sneak in without my approval."
- **Concepts explained:** an MCP server is a local program running with the user's permissions; Playwright MCP is for inspecting/debugging the running app only.
- **TODO:** —

## 2026-12-10 — Planning: component tree & where state lives

- **Did:** Sketched the component structure and state ownership (no code yet). Tree so far: `App` → `SearchBar`, `WeatherCard`, `SavedLocations`.
- **Options considered:** `SavedLocations` nested inside `WeatherCard` (A) vs sibling of `WeatherCard` under `App` (B); tested against scenarios (app load with saved items and no search, add, remove/refetch). Reading: react.dev — Sharing State Between Components.
- **Decision & justification:** Option B — on load the saved list must show even when there is no search result (so no `WeatherCard`), and add works by `WeatherCard` calling `onAdd` up to `App`, which passes the list down to `SavedLocations`. Search text lives in `SearchBar` (only it needs every keystroke); on submit `SearchBar` sends the city together with the units.
- **Concepts explained:** one-way data flow (props down, callbacks up; siblings share data via their parent); state lives in the closest common parent of its readers/writers; a controlled input updates state on every keystroke regardless of when the fetch runs; ER diagrams model database entities, not component data flow; Error Boundaries catch render errors, not fetch failures (those are ordinary state).
- **TODO:** decide where loading/error for the search live and render; where the Error Boundary test button sits; whether each saved item is its own component; clarify how per-item refetch updates the list.

## 2026-12-11 — Planning: search loading/error & saved-item rows

- **Did:** Settled where the search result, loading and error state live and render (no code yet).
- **Options considered:** render loading/error inline in `App`, inside `WeatherCard`, or in a new wrapper component; for state location, applied the closest-common-parent rule. For saved rows: inline in `SavedLocations` vs a separate row component (criteria: size of one row, testing a row on its own).
- **Decision & justification:** `WeatherCard` renders both "here's the weather" and the loading/error states — "easier to work with". The search state lives in `App`, because `SearchBar` starts the search and `WeatherCard` shows it, and they're siblings. Saved-row component: Deferred by student — revisit after the state-tool decision.
- **Concepts explained:** the `SavedLocation` shape means each saved item keeps its own `weather`/`status`/`error`; refetch updates that row in place and does not involve `WeatherCard`; the Error Boundary test button deliberately throws during render so the fallback can be demonstrated.
- **TODO:** confirm the student understands that refetch is per item (they first assumed it refreshes all rows); write the Search data-flow chain; Error Boundary placement.

## 2026-12-11 — Planning: search data-flow chain

- **Did:** The student wrote the search chain: `SearchBar` calls `onSearch(city, units)` up to `App` → the city is geocoded to coordinates and the weather is fetched from Open-Meteo → `App`'s state is loading while the request runs → on success `WeatherCard` gets `weather` (temp, code, fetchedAt), on failure it gets `error` and shows a readable message.
- **Options considered:** — (planning exercise, not a choice between options)
- **Decision & justification:** Chain written by the student in their own words (summarised above).
- **Concepts explained:** the Open-Meteo weather endpoint needs latitude/longitude, so geocoding comes first; `weather.code` is a WMO weather-condition code (clear, rain, snow…), not the units; state holds the status, and components render it.
- **TODO:** per-item refetch understanding (corrected: each row refetches individually); what the current result must keep so "Add" can build a full `SavedLocation`; how `tempC` relates to imperial units; Error Boundary placement.

## 2026-12-11 — Planning: what the current search result holds

- **Did:** Defined the contents of the current search result in `App` (no code yet). It holds `name`, `latitude`, `longitude` (from geocoding), `units` (captured at search time) and `weather`. `id`, `status` and `error` are created by `App` when the item is added to the saved list. Search loading/error stay as `App` state rendered by `WeatherCard` (earlier decision unchanged).
- **Options considered:** for `units`, read from the selector when Add is clicked vs store with the result at search time (test case: search "Oslo" in metric, switch to imperial, then Add). For `tempC`, always store Celsius and convert for display vs store the value in the units requested from the API (`temperature_unit` parameter); criteria were whether the field name stays honest and where shared conversion code lives. Reading: Open-Meteo docs (Settings / API parameters).
- **Decision & justification:** `units` stored with the result: "set along with the city name at search time so selector changes can't mislabel the result." `id`/`status`/`error` are created by `App` on Add. `tempC` rule: still open (see TODO).
- **Concepts explained:** the Open-Meteo `temperature_unit=fahrenheit` parameter (Celsius by default); field names should describe what they hold; loading and error are states of the search, not part of the result data.
- **TODO:** `tempC` rule. The student proposed renaming it to `temp`, but the `SavedLocation` shape is fixed by the task. Also decide where a shared conversion helper lives.

## 2026-12-11 — Planning: `tempC` rule & conversion helper

- **Did:** Settled what `tempC` stores and where unit conversion lives (no code yet).
- **Options considered:** (A) always store Celsius in `tempC` and convert for display vs (B) request the chosen units from the API via `temperature_unit` and store that value. Criteria: whether the field name stays honest under the fixed `SavedLocation` shape, and where shared conversion code lives. For the helper: inside `App` passed down as a prop vs a separate module imported by the components that display temperatures. Criteria: unit-testability, and whether `App` needs to know about formatting.
- **Decision & justification:** Option A: "the API's default is Celsius," so `tempC` always holds Celsius. The student asked for the coach's pick first; none was given, and they chose A themselves. Helper: a separate module that `WeatherCard` and the saved-items list import, because "it is quite easy to unit-test and `App` does not need to know anything."
- **Concepts explained:** the closest-common-parent rule applies to state, not to pure functions; a pure function can live in its own module and be imported anywhere.
- **TODO:** confirm the fetch omits `temperature_unit` under option A; start Feature 2 (`SearchBar` + units selector).

- **2026-12-11 — Note:** the student confirmed that under opti
  on A the fetch omits `temperature_unit` (Celsius always; con
  version happens only for display).

**2026-12-11 — Note:** `CHANGELOG.md` was edited directly by the student again: the sentence about asking for the coach's pick was restored, the confirmation note was reformatted, and the previous note recording a direct edit was removed.

## 2026-12-11 — Setup check (Feature 1)

- **Did:** The student ran `pnpm install`; `pnpm dev`, `pnpm lint`, `pnpm format` and `pnpm test` all passed. Vite/TS/Oxlint/Oxfmt/Husky/Vitest/RTL came with the starter.
- **Options considered:** — (tooling check, no design choice)
- **Decision & justification:** — (no decision required)
- **Concepts explained:** the student explained Husky in their own words: the pre-commit hook runs the checks and stops the commit if they fail. Corrected: TS `strict` catches compile-time problems (implicit `any`, unchecked `null`/`undefined`); it can't prevent runtime errors such as a failed fetch.
- **TODO:** `SearchBar`: the student now says `units` lives in `App`. This differs from the earlier plan (`SearchBar` sends city + units on submit) and needs a justification. Props type to be revised (city text is state, not a prop; callback missing).

## 2026-12-11 — Feature 2: `SearchBar` state & props

- **Did:** Settled where `SearchBar`'s state lives; the student started step 1 (the form markup) in `src/components/SearchBar.tsx`.
- **Options considered:** `units` owned by `App` vs by `SearchBar`. Criterion: who reads and writes the selector value while it changes, vs who needs it only at submit (closest-common-parent rule).
- **Decision & justification:** `units` stays in `SearchBar`: "only it reads the selector." `App` receives it through `onSearch(city, units)` at submit. The only prop is the callback.
- **Concepts explained:** props are inputs from the parent (functions can be props); state is owned by the component; `onSubmit` on the form handles Enter; `preventDefault` stops the page reload; narrowing a `string` to `Units` without `any`; labels for accessibility and RTL queries.
- **TODO:** write the props type; fix step-1 markup (options, placeholder, render in `App`); steps 2–5.

## 2026-12-12 — Feature 2: units selector `onChange` fix

- **Did:** The student fixed the select's `onChange` in `SearchBar.tsx`. It now reads the new value into a local `value`, checks that it is `"metric"` or `"imperial"`, and passes the same `value` to `setUnits`. Type-check passes. Fixed over two attempts: the first still checked `units` (state), the second checked `value` but passed `event.target.value`.
- **Options considered:** — (bug fix within the logged `SearchBar` design, no new choice)
- **Decision & justification:** — (no decision required)
- **Concepts explained:** in the handler, state still holds the old value and the event holds the new one; TypeScript narrowing applies only to the exact variable that was checked; `pnpm lint` warns that `onSearch` in `App` doesn't use anything from `App` yet, which is expected for a placeholder.
- **TODO:** `SearchBar` steps 2–5.

**2026-12-12 — Note:** The student replaced the hand-written union with `Units` in `useState`. They explained narrowing back as "narrowing works on references, not on values". Refined together: narrowing belongs to the exact variable or expression that was checked, not to the value it holds.

## 2026-12-12 — Feature 2: how labels attach to the form fields

- **Did:** Added labels with `htmlFor` to the city input and the units select; set `type="submit"` on the button.
- **Options considered:** explicit association (`id` plus `htmlFor`) vs nesting the field inside `<label>`. Criteria: `id` uniqueness if the component renders twice, freedom of layout and styling, how much markup each needs, whether RTL `getByLabelText` works both ways. For the ids: `useId` vs a fixed string. Reading: MDN `<label>` (Associating a label with a form control), react.dev `useId`.
- **Decision & justification:** Explicit association: "in case of nesting not all assistive technologies support implicit association." The student first chose fixed strings because "it is not a complex web application". After more reading they switched to `useId`: "better for reusable components, and it provides unique and stable IDs between re-renders." One `useId()` call per component, with `-city` and `-units` suffixes.
- **Concepts explained:** `htmlFor` replaces `for` in JSX; ids share one namespace across the page; `useId` exists to avoid duplicate ids between component instances.
- **TODO:** run `pnpm format`; decide how to handle empty or whitespace-only searches.

## 2026-12-12 — Feature 2: empty-search guard

- **Did:** Implemented the guard in `SearchBar`: trim, then check; the error is held in `useState` and shown in a `<p role="alert">`; it clears when the user types; the input gets `aria-invalid` and `aria-describedby` while the error shows; `onSearch` receives the trimmed city. Removed `aria-required` from the label and `trim()` from `App`.
- **Options considered:** what counts as empty (only `""`, or also spaces-only); guard in `SearchBar` vs `App`; feedback: silent / disabled button / own message / HTML `required`. Criteria: does the user understand why nothing happened, accessibility, does it catch spaces-only, what an RTL test would assert. Reading: MDN `trim()`, `required`, `role="alert"`.
- **Decision & justification:** Empty means `""` or only spaces; leading and trailing spaces are trimmed. The guard lives in `SearchBar`: "SearchBar owns the raw text, so App gets only clean input." Feedback: "silent feedback is not acceptable — if input is empty, an error will be shown to the user." The error message is held in `useState` in `SearchBar`. `required` removed "so only one message style shows" (see the 2026-12-13 entry: it is back on the input, together with `noValidate` on the form). First tried `required` plus `trim()` in `App`; testing spaces-only showed that `onSearch` was still called with `""`.
- **Concepts explained:** `required` doesn't treat spaces as empty; `console.log("")` prints nothing, which hid the call; hooks must run at the top level because React matches hooks to state by call order; `aria-required` belongs on fields, not labels.
- **Order settled:** trim first, then check whether the result is empty. The student's first plan checked before trimming, which would let `"   "` through; they corrected it after tracing that input.
- **TODO:** explain-back on why `aria-describedby` is set only while the error shows.

## 2026-12-13 — Feature 2: splitting `SearchBar` under the line limit

- **Did:** Moved the city label, input and error into `CityInput`, and the units label and select into `UnitsSelect`. Each generates its own ids with `useId`. `SearchBar` keeps the `city`, `units` and `error` state, the validation and `handleSubmit`. The first attempt, a named `handleSelect` inside `SearchBar`, didn't shorten the component (58 lines). Lint now has no warning for `SearchBar`.
- **Options considered:** a named handler inside the component vs moving the handler out vs extracting the units label + select, or the error message, into components. Criteria: which piece is self-contained and could be tested or reused on its own, and whether the split keeps state where the logged decisions put it (units in `SearchBar`).
- **Decision & justification:** Two child components that hold no state: "SearchBar stores data, validates and sends data. The other two components do not store state but just pass data to SearchBar."
- **Concepts explained:** a function defined inside a component counts toward that component's line count; the child components are controlled, getting `value` from the parent and reporting changes through `onChange`; `pnpm format` only checks, and `pnpm format:fix` rewrites the files.
- **TODO:** `required` and `noValidate` both removed, back to the logged rule: one message style, the app's own error. The student explained `aria-describedby` back: without the error element, the input would refer to an element that doesn't exist. Completed together: that's a broken reference, and while the error shows, the description is re-read each time the field gets focus. The student ran `pnpm format:fix`.

## 2026-12-13 — Testing strategy: `SearchBar`

- **Did:** Chose the level for testing the search form and listed the behaviours to test (no tests yet).
- **Options considered:** (a) test `SearchBar` as a whole with its children; (b) test `CityInput` and `UnitsSelect` on their own; (c) a mix. Criteria: where the logic lives, which tests would break on a refactor the user can't see, whether a child has behaviour of its own. For each behaviour: is it user-visible, or the component's output, vs an implementation detail. Reading: RTL intro and Guiding Principles, About Queries, `user-event` intro; requirements in `TASK.md` Feature 8.
- **Decision & justification:** (a) "Test SearchBar as a whole, since the logic lives there. The user does not care what code or components are there; tests are sustainable for potential refactoring." Behaviours to test: (1) valid city plus units → `onSearch` called once with the trimmed city and the selected units; (2) empty submit, both `""` and `"   "` → "Enter city name" shown, `onSearch` not called; (3) typing after an error → the message disappears; (4) switching units, then submitting → `onSearch` receives the new units. The student first called (4) an implementation detail, then reclassified it as behaviour: "parent depends on units value."
- **Concepts explained:** the task's test rules (Vitest + RTL, behaviour not internals, mocked network, coverage ≥ 80% statements, and `vite.config.ts` also wants 80% lines); the setup in `vite.config.ts`; coverage counts lines that ran, not checks made; a component's output (what its callback receives) is behaviour, while state names and which child calls which setter are implementation details; in a `SearchBar` test, "the user sees the result" means checking what `onSearch` received.
- **TODO:** write `SearchBar` tests for behaviours 1–4.

## 2026-12-14 — Feature 8: `SearchBar` tests

- **Did:** Wrote `src/components/SearchBar.test.tsx` with 6 tests covering behaviours 1–4: a trimmed city with default metric units; units the user selected; an empty and a spaces-only city each show the alert, mark the field invalid and don't call `onSearch`; typing after an error clears it. Shared setup lives in a `renderSearchBar()` helper; the tests are in two `describe` blocks (valid / invalid input). Coverage 96% statements, 93% branches, 100% lines.
- **Options considered:** for shared setup: a helper function / `beforeEach` / nested `describe` blocks (criteria: a test readable on its own, removing repetition vs moving lines around). For the assertions: `getByRole("alert")` vs text lookup, `toBeInvalid()` vs a raw attribute check, `queryByRole` for "gone".
- **Decision & justification:** Helper: "removes repetitive code, tests run." `toBeInvalid()` is behaviour: "a screen-reader user hears 'invalid' — aria-invalid is part of what the form tells the user." The test that covered behaviours 1 and 4 was split so each name says what broke. The `if` inside a test was removed. Uncovered branch `UnitsSelect.tsx:15` left uncovered: "user can't select other values."
- **Concepts explained:** Arrange / Act / Assert; `vi.fn()` with `toHaveBeenCalledTimes` / `toHaveBeenCalledWith`; `await` on every `user-event` action; `getBy` throws when nothing matches, `queryBy` returns `null`; a guard assertion proves something disappeared and didn't just never appear; logic inside a test is a warning sign.
- **TODO:** — (`pnpm format:fix` done; tests, lint and format all pass.)

## 2026-12-14 — Planning: stale search responses (Feature 6 cleanup)

- **Did:** Checked the spec for Open-Meteo request code (there is none: `TASK.md` only suggests the API and says what the requests must do). Planned how to handle a search that is replaced by a newer one (no code yet).
- **Options considered:** test case: search "Oslo", then "Paris" before the first response arrives. Ways to handle the old response: ignore it with a flag, or abort it with `AbortController`. Criterion: Feature 6 says to abort or ignore stale responses, with no state updates after unmount and no duplicate requests. Reading: `docs/hooks.md` → _Basic Hooks_ (`useEffect`), Open-Meteo docs.
- **Decision & justification:** Abort: "both requests would be in process, whichever finishes last would win. AbortSignal will be needed to pass in the fetch functions and pass to both requests" (the geocoding and the forecast request).
- **Concepts explained:** without cleanup, two searches race and the last response to arrive wins, not the last search.
- **Controller placement settled:** "The effect creates the controller; cleanup aborts it on re-run or unmount."
- **Aborted fetch settled:** "An aborted fetch rejects, so nothing after the await runs and control jumps to catch (and finally). That rejection is expected, not a failure: if catch handled it like any error, the stale request would show an error and overwrite the new request's loading state." Plan: the first line of `catch` returns early when `controller.signal.aborted` is true, so a cancelled request updates no state and logs nothing.
- **TODO:** write the effect (no fetch or effect code is in `src/` yet). Check what `finally` does on an aborted request: it still runs, so it must not clear the newer search's loading state.

## 2026-12-14 — Testing strategy: `WeatherCard`

- **Did:** Listed the behaviours of `WeatherCard` to test (no tests yet).
- **Options considered:** criterion carried over from the `SearchBar` strategy: what the user sees vs an implementation detail. Reading: RTL Guiding Principles, About Queries.
- **Decision & justification:** Behaviours the user sees: "name, rounded temperature with unit, weather description, updated time."
- **Concepts explained:** —
- **TODO:** choose inputs that prove each behaviour (rounding, both units, an unknown code), and decide how to make the time assertion independent of locale and time zone.

## 2026-12-14 — `WeatherCard` tests: inputs and update time

- **Did:** The student wrote 7 behaviour tests in `WeatherCard.test.tsx`. They cover the heading, the article named after the location, rounding (`-3.7` → `-4°C`), the `°F` unit, a known weather code, an unknown code (`999` → "Unknown weather"), and the `<time>` element's `dateTime`. All tests pass.
- **Options considered:** how to test the update time without depending on the machine's locale or time zone: (1) build the expected string in the test with `toLocaleTimeString`, (2) fix the locale and time zone for the test run and assert a literal, (3) assert the ISO `dateTime` attribute and leave the visible text unchecked. Criteria: does it catch a real bug in what the user sees; does it pass on any machine and in CI; can a test that copies the component's logic still fail when that logic is wrong. Reading: RTL Guiding Principles, About Queries.
- **Decision & justification:** Keep the `dateTime` check: "visible time depends on machine locale." The student classified the `dateTime` check (found with `container.querySelector("time")`) as "not a behaviour, users does not see that." They accept that the visible "Updated HH:MM" text is not tested.
- **Concepts explained:** `dateTime` is machine-readable meaning that browsers, search engines and some assistive tech read, but sighted users don't; a test that copies the implementation's logic can't catch a bug in that logic.
- **TODO:** The lint warning about `onSearch` in `App.tsx:12` is still open. (Format check now passes.)

## 2026-12-14 — Search fetch: `api/openMeteo.ts` + `useCurrentWeather` (review)

- **Did:** The student added `src/api/openMeteo.ts` (geocoding and forecast fetches that take an `AbortSignal` and parse the `unknown` JSON with type guards) and `src/hooks/useCurrentWeather.ts` (an effect keyed on `query` that aborts in cleanup and returns early in `catch` when aborted, with no `finally`). `App` now holds `query` in `useState` and renders the loading, error and success states. The code was written before the custom-hook question was answered. Reviewed: tests pass (13), format is clean, `tsc` is clean. Lint shows 2 errors (`set-state-in-effect` at `useCurrentWeather.ts:34`, `prefer-tag-over-role` at `App.tsx:21`) and 1 warning (`preserve-caught-error` at `openMeteo.ts:22`). Coverage is below the bar: 44% statements, with no tests for the api module or the hook. The old `onSearch` lint warning is gone.
- **Options considered:** custom-hook boundary: keep the effect inline in `App` or extract it into a hook. Criteria: reusability, testability. Reading: `docs/hooks.md` → _Custom Hooks_.
- **Decision & justification:** Pending: the student extracted the hook and still owes the one-line justification.
- **Concepts explained:** —
- **TODO:** justify the hook extraction; fix the 2 lint errors; choose how to mock the network in tests and raise coverage above 80%.

## 2026-12-14 — Lint fixes and tests for the search fetch (review)

- **Did:** The student fixed all 3 lint findings. `loading` is now set in the `search` event handler instead of the effect (`useCurrentWeather` returns `{ state, search }`). The loading message uses `<output>` instead of `role="status"`. The network error keeps the original through `{ cause }`. Tests were added for the hook (5, using `renderHook` with `vi.mock` on the api module, including abort on re-search and on unmount), for `App` (3), and for `openMeteo` (7, stubbing global `fetch`). Review: lint, format and `tsc` are clean; 21 tests pass. But the api tests are in `src/api/openMeteo.text.ts` (typo for `.test.ts`), so Vitest never runs them: `openMeteo.ts` is at 5% coverage and the total is 61% statements, below the 80% bar.
- **Options considered:** for testing `openMeteo.ts` itself: stub global `fetch`, since `vi.mock` on the module skips its own code.
- **Decision & justification:** The student stubbed `fetch` with `vi.stubGlobal` for the api module tests. Justification still owed.
- **Concepts explained:** a test file only runs if its name matches Vitest's include pattern (`*.test.*` / `*.spec.*`).
- **TODO:** rename to `openMeteo.test.ts` and re-check coverage; the `cause` test sits in the `fetchCurrentWeather` describe but calls `geocodeCity`; decide whether the abort test proves that a stale response can't overwrite a newer one.

## 2026-12-14 — Saved locations: `useState` vs `useReducer`

- **Did:** Chose the state tool for the `SavedLocation[]` collection (no code yet).
- **Options considered:** `useState` vs `useReducer`. Criteria: how many places update the array (add, remove, refetch start, success, failure); where the per-item `idle → loading → success/error` lifecycle is written; how to test the update logic without rendering; how each fits a `useLocalStorage` hook. Reading: `docs/hooks.md` → _Basic Hooks_ (`useState`), _Advanced Hooks_ (`useReducer`).
- **Decision & justification:** `useReducer`. Consistency: "useState — five operations in five handlers, while with useReducer the array is changed in one place." Lifecycle: "useState spread through handlers, useReducer in one place." Testability: "reducer — clean function; useState cumbersome." (The student also noted that the spec recommends `useReducer`; the reasons above are their own.)
- **Concepts explained:** —
- **TODO:** answer the persistence criterion (how the reducer's state reaches `useLocalStorage`); list the action names and payloads.

## 2026-12-15 — Saved locations: reducer actions (design)

- **Did:** The student sketched the reducer actions (no code yet).
- **Options considered:** for each action, the payload and what it changes in the array.
- **Decision & justification:** `added` { id, name, latitude, longitude, units, weather? } (no status or error) appends a new item. `removed` { id } returns the array without that item. `refetchStarted` { id }: status → loading, error cleared, weather kept; "no duplicate requests". `refetchSucceeded` { id, weather }: status → success, weather replaced, error cleared. `refetchFailed` { id, error }: status → error, error set, "old weather kept as cached data".
- **Concepts explained:** a pure reducer: `(state, action) → newState`, with no side effects, so it can be tested by calling it directly.
- **TODO:** the initial `status` of an added item; adding the same place twice; actions for an `id` that is no longer in the list; where "no duplicate requests" is enforced; where `id` and `fetchedAt` are created; persistence (initial load and saving).

## 2026-12-15 — Saved locations, persistence, per-item refetch (review)

- **Did:** The student added `savedLocationsReducer` (5 actions, with tests), `useLocalStorage`, `useSavedLocations` (reducer initialised lazily from storage with `hydrate`; persists without `status`/`error`), `useRefetchLocation` (an effect per item that runs while `status === 'loading'` and aborts in cleanup), the `SavedLocations` and `SavedLocationItem` components, `utils/errorMessage`, a `headingLevel` prop on `WeatherCard`, and "Save to list" in `App`. This code was written before the 6 open design questions were answered in words. Review: 67 tests in 11 files pass; coverage 97% statements / 91.5% branches; lint, format and `tsc` are clean.
- **Options considered:** the 6 open questions from the actions design. The code answers each one: an added item's status is `success` if it has weather, otherwise `idle`; duplicates are matched by coordinates + units and ignored; an unknown or non-loading `id` leaves the state unchanged; the reducer ignores `refetchStarted` while loading and the button is disabled; `id` comes from `crypto.randomUUID()` in `App` and `fetchedAt` from the API layer; storage is loaded through the `useReducer` `init` argument and saved by an effect.
- **Decision & justification:** Deferred by student: "I will come later with responses". The reasons for these 6 choices are to be given in their own words.
- **Concepts explained:** —
- **TODO:** justifications for the 6 choices. Review findings: (1) `hydrate` doesn't validate `weather`, so a corrupted stored `weather` (e.g. `{}`) reaches `WeatherCard`, where `new Date(undefined).toISOString()` throws during render; (2) `useLocalStorage` uses `JSON.parse(raw) as T`, a type assertion that is only safe when `T` is `unknown`; (3) `toMessage` in `useCurrentWeather` duplicates `utils/toErrorMessage`; (4) the file names `useRefetchLocations.test.ts` and `useRefetchLocation.ts` don't match. Still missing: Feature 7 Error Boundary + test button, deployment, the `<h1>` placeholder text.

## 2026-12-15 — Error Boundary + crash test button (review)

- **Did:** The student added a class `ErrorBoundary` (`getDerivedStateFromError` sets `hasError`; `componentDidCatch` logs the error and component stack with `console.error`; takes a `fallback` prop) and `CrashTestButton` (sets state on click, then throws during render). In `App`, both `SavedLocations` and `CrashTestButton` are inside one boundary, whose fallback is "Saved locations could not be shown." The student reported the corrupted-`weather` bug as eliminated. Review: `hydrate` still doesn't validate `weather`, so the data is still accepted; the boundary now contains the crash to the saved-list region instead of blanking the app. 67 tests pass and lint is clean, but there are no tests yet for `ErrorBoundary` or `CrashTestButton`.
- **Options considered:** boundary placement (whole app / saved list / each item / several); what the fallback shows and how the user recovers; what is logged vs shown; how the test button throws during render. Reading: `docs/README.md` → the Error Boundary link.
- **Decision & justification:** Unresolved (not the student's call yet): the code was written before the placement question was answered; the reason is owed.
- **Concepts explained:** containing a render error (boundary) vs preventing it (validating on load); an error thrown in an event handler isn't caught by a boundary.
- **TODO:** the placement reason; a recovery path in the fallback; validate `weather` in `hydrate`; tests for the boundary and the crash button; the 6 design reasons from the previous entry.

## 2026-12-15 — Error Boundary: `renderFallback` render prop

- **Did:** The student changed the `fallback: ReactNode` prop to `renderFallback: (reset) => ReactNode` and added a `reset` method that clears `hasError`, which gives the fallback a recovery path. They added `ErrorBoundary.test.tsx`. 75 tests in 12 files pass; lint and format are clean.
- **Options considered:** a `fallback` element prop vs a `renderFallback` function prop.
- **Decision & justification:** `renderFallback`: "a render prop: the boundary calls it as a function rather than mounting it as a component, so no new component type is created per render. The render prefix states that and matches the lint rule's convention."
- **Concepts explained:** a function prop lets the boundary pass values (here `reset`) into the fallback, which a ready-made element prop can't receive.
- **TODO:** the boundary-placement reason; validate `weather` in `hydrate`; the 6 design reasons.

## 2026-12-15 — Error Boundary placement and recovery

- **Did:** No code change. Checked the committed placement: one `ErrorBoundary` per saved item inside `SavedLocations` (keyed by `location.id`, the fallback names the location and offers Remove), and a separate boundary around `CrashTestButton` in `App` (the fallback offers "Reset demo"). This replaces the earlier review note that said a single boundary wrapped the list and the crash button: that described an earlier working copy.
- **Options considered:** whole app / saved list / each item / several; how the fallback recovers (reset vs changing the data).
- **Decision & justification:** Render prop: "so the boundary can pass reset into it, which gives the user a way to recover instead of a dead end." Placement: "Each saved location has its own boundary because its data is read back from localStorage and may be corrupted, so one bad item shows a fallback with Remove while search and the other locations keep working; the crash demo has a separate boundary so it never hides real data." Recovery: "Reset only clears the boundary's flag; the broken data is still in props, so the next render throws again. Recovery has to change the data, which is why the per-item fallback offers Remove instead of reset."
- **Concepts explained:** a JSX element passed as a prop is a description, not a new component type; the real gain of a function prop is passing values into the fallback.
- **TODO:** decide whether `hydrate` should also validate `weather` (prevent vs contain); the 6 reducer design reasons; the duplicate `toMessage`; the `<h1>` placeholder; deploy.

**2026-12-15 — Note:** The student restated the `useReducer` choice in one line: "five kinds of updates touch one array, so a reducer keeps every transition in one pure function I can test without rendering." The 6 design reasons from the 2026-12-15 review are still owed.

**2026-12-15 — Note:** Reducer design principle, in the student's words: "Actions as events: components dispatch what happened (refetchStarted, refetchSucceeded), and the reducer decides how state changes." The 6 specific design reasons (initial status, duplicates, stale ids, duplicate requests, where `id`/`fetchedAt` are created, persistence) are still owed.

**2026-12-15 — Note:** Stale ids and duplicate requests (questions 3 and 4), in the student's words: "Lifecycle guards: refetchStarted is ignored while loading, and late results are ignored unless the item is loading, which prevents double requests and stale overwrites." Still owed: why the button is also disabled, initial status, duplicates, where `id`/`fetchedAt` are created, persistence.

**2026-12-15 — Note:** Duplicates (question 2), in the student's words: "a location counts as a duplicate when coordinates and units match, so the same city in °C and °F can both be saved." Still owed: why the button is also disabled, initial status, where `id`/`fetchedAt` are created, persistence.

**2026-12-15 — Note:** Units per location, in the student's words: "units are stored with each saved location, so a refetch uses the units it was saved with, not the current select." Still owed: why the button is also disabled, initial status, where `id`/`fetchedAt` are created, persistence.

**2026-12-15 — Note:** Persistence (question 6), in the student's words: "only user data is saved; status and error are dropped and rebuilt on load, so nothing gets stuck in loading after a reload." Still owed: why the refetch button is also disabled, the initial status of an added item, where `id`/`fetchedAt` are created.

**2026-12-15 — Note:** Disabled refetch button, in the student's words: "The reducer guard keeps state correct, but a clickable button that silently does nothing is confusing; disabling it shows the user a refetch is already in progress." Still owed: the initial status of an added item, where `id`/`fetchedAt` are created.

**2026-12-15 — Note:** Purity (where `id`/`fetchedAt` are created), in the student's words: "The reducer must be pure: same state and action, same result. Generating ids or timestamps inside would make every call different, so toEqual couldn't predict the output; they're created where the event happens and passed in the action." Still owed: the initial status of an added item (`success` with weather vs `idle`).
