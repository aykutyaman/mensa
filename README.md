# Recipe Recommender

A take-home React app: a two-step recipe recommender built with React 19, TypeScript, and Vite.

## Stack

React 19 + TypeScript (strict) + Vite. State management via `use-effect-reducer`. Schema validation via `zod`. Pattern matching via `ts-pattern`. Result/error modelling via `better-result`. HTTP via `axios`. Tests via `vitest`.

**Not used** (deliberately): React Query, a router, Redux Toolkit, Storybook, property-based testing libraries. Each was evaluated and rejected for this scope — see *Design Decisions*.

## Getting Started

Requires Node 20.19+ or 22.12+ (Vite 8 / rolldown engine constraint) and npm 10+.

```bash
npm install         # install dependencies
npm run dev         # start dev server at http://localhost:5173
npm run build       # type-check and build for production
npm run preview     # preview the production build locally
npm test            # run vitest in watch mode
npm run test:run    # run the test suite once (CI mode)
npm run typecheck   # type-check without emitting
npm run lint        # eslint
```

### Try these combinations

TheMealDB's catalog is sparse — many area + ingredient pairs return zero recipes. Combinations verified to return multiple meals (so the *New idea* button actually rotates):

| Cuisine  | Ingredient | Pool size | Example                  |
|----------|------------|-----------|--------------------------|
| Spanish  | Chorizo    | 15        | Chicken & chorizo rice pot |
| Italian  | Olive Oil  | 14        | Chicken Alfredo Primavera |
| Thai     | Garlic     | 7         | Drunken noodles (pad kee mao) |
| Japanese | Soy Sauce  | 6         | Chicken Karaage          |
| British  | Beef       | 5         | Beef and Mustard Pie     |
| Mexican  | Avocado    | 3         | Cajun spiced fish tacos  |

Empty intersections (e.g. *Italian + Pasta*, *Indian + Chicken*) route to the `Failure` state with `cause: NoMatchingRecipes` — also worth trying to see the empty-pool UI.

## Project Structure

```
src/wizard/    wizard FSM (state, events, reducer, effects, provider)
src/history/   history FSM
src/catalog/   catalog FSM — one-shot reference data (areas, ingredients)
src/models/    domain types + Zod schemas + tagged errors
src/ui/        shared presentational components (Button, Card, Combobox, …)
src/utils/     pure helpers (selectRecipe) + storage primitives & wrappers
src/api/       HTTP layer — createApi returning Result
```

## Design Decisions

### Reducer-with-effects over XState or Redux

Wizard runs on [`use-effect-reducer`](https://github.com/davidkpiano/useEffectReducer) — a ~3KB reducer-with-effects library by XState's author. XState is overkill for one user flow; Redux Toolkit too heavy for one slice; React Query unneeded because the FSM *is* the cache.

### State as a discriminated union

`WizardState` is a discriminated union (`CuisineSelection | IngredientSelection | FetchingPool | FetchingDetail | RecipeRecommendation | Failure`); each variant declares only its legal fields. **Loading and error are FSM nodes, not boolean flags** — strict TS keeps the discriminator honest.

### Errors as values — `Result<T, AppError>`

Every fallible op returns `Result<T, E>` ([`better-result`](https://better-result.dev)); `AppError` is a tagged union (`NetworkError`, `ApiError`, `ParsingFailure`, `NoMatchingRecipes`, `AllRecipiesShown`, `StorageWriteFailed`, …). The UI uses `matchError` for compile-exhaustive rendering — a new variant fails the build until every site handles it. Empty- and exhausted-pool cases route to `Failure` with their own `cause` rather than separate states.

### Effects fire inline from event arms

Each event arm both transitions and fires its effect via `exec(...)` — `RECOMMEND` becomes `FetchingPool` *and* triggers `fetchPool`. The reducer reads as one transition graph: state change and side effect, side by side.

### Sibling FSMs, not a composed reducer

Wizard, history, and catalog are three independent `useEffectReducer` calls — each typed against its own `State`/`Event`/`Effect` unions, none knows another's internals. Composition fights the library (`exec`'s `EffectEntity<TState, TEvent>` is contravariant); siblings match its design.

### React context as the FSM provider boundary

Each slice ships a `Provider` (`WizardProvider`, `CatalogProvider`) that runs `useEffectReducer` and exposes `[state, dispatch]` via context. Step components call `useWizard()` to dispatch — no prop-drilling, and the context boundary doubles as the test seam.

### Catalog: one-shot reference data as its own slice

Areas and ingredients are static lookup data; catalog is a 3-state FSM (`Loading | Failure | Ready`) that fetches once at mount via `InitialEffectStateGetter` and stays `Ready` for the session. Parallel to the wizard rather than nested inside it — the combobox reads catalog without coupling to the wizard's flow.

### Business logic in the reducer, transport in the effect handler

The reducer owns domain decisions (filter by area, call `selectRecipe`); the effect handler is pure I/O — *fetch by ingredient, hand back what came*. Heuristic: anything that depends on current state or encodes a domain rule belongs in the reducer; pure I/O belongs in the handler.

### Pattern matching with `ts-pattern`

States and events are matched with `match(...).with(...).exhaustive()` — adding a new variant becomes a compile error at every site, not a runtime fall-through.

### Schema-validated I/O at every boundary

Both ends of the network are validated by `zod`: inputs before the request fires, responses before reaching reducer state. Failures become `ParsingFailure { origin: "request" | "response" }` so the UI can distinguish them.

### Adapter boundary — raw API shape vs. domain shape

`adaptMealDetail` transforms TheMealDB's flat `RawMealDetail` (20 columns of `strIngredient1..strIngredient20`) into domain `MealDetail` with `ingredients: { name, measure }[]`. Anti-corruption layer at the type level — components never see `strIngredient17`.

### Combobox is a small hand-rolled FSM

`src/ui/Combobox/` is a 3-state FSM (`Closed | OpenNoHighlight | OpenHighlighted`). The split is load-bearing: `Enter` only commits from `OpenHighlighted`, so the type system enforces "no commit without a highlight." Same reducer pattern as the wizard, scaled down — `useReducer` + `ts-pattern` is the right size for synchronous UI state.

### `useReducer` for the combobox, `useEffectReducer` for the wizard

The wizard needs transition-coupled async (`fetchPool`, `persistEntry`) — `exec` from inside an event arm shines there. The combobox has one synchronous prop callback (`onSelectedItemChange`); plain `useReducer` is the smallest tool that fits.

### Persistence — versioned keys, per-entry tolerance, upsert by id

History persists to `localStorage` under `history:v1` (versioned key = explicit migration intent), each stored entry is `safeParse`d individually so one bad entry doesn't poison the read, and `upsertHistoryEntry` filters by `mealId` so toggling Like ↔ Dislike updates rather than appends.

### Storage layer — generic primitives + domain wrappers

`src/utils/storage/index.ts` exposes three schema-driven generics (`readStorageItem`, `writeToStorage`, `removeStorageItem`) with no domain imports; `history.ts` next door composes them into `upsertHistoryEntry`.

### File layout — cohesive feature modules, not layer-split

Each FSM directory (`wizard/`, `history/`, `catalog/`) keeps its `state`, `events`, `reducer`, `effect-map`, and `provider` together — one folder per feature. Splitting reducers into a generic `reducers/` and types into a shared `models/` would scatter one feature across many folders; cohesion-by-feature wins over cohesion-by-kind.
