import type {
  EffectReducer,
  EffectReducerExec,
  InitialEffectStateGetter,
} from "use-effect-reducer";
import type { Cuisine, Ingredient } from "../models/domain";
import type { AppError } from "../models/errors";
import { match } from "ts-pattern";

// ----------- state -------------
export type Loading = {
  kind: "Loading";
};

export type Failure = {
  kind: "Failure";
  cause: AppError;
};

export type Ready = {
  kind: "Ready";
  areas: Cuisine[];
  ingredients: Ingredient[];
};

export type CatalogState = Loading | Failure | Ready;

// ------------event ------------

export type CatalogEvent =
  | { type: "LOADED_OK"; areas: Cuisine[]; ingredients: Ingredient[] }
  | { type: "LOADED_ERR"; cause: AppError }
  | { type: "RETRY" };

// ------------effects----------
export type CatalogEffect = { type: "loadCatalog" };

type Exec = EffectReducerExec<CatalogState, CatalogEvent, CatalogEffect>;
// ------------reducer ---------

const loading = (state: Loading, event: CatalogEvent) =>
  match<CatalogEvent, CatalogState>(event)
    .with({ type: "LOADED_OK" }, (e) => ({
      kind: "Ready",
      areas: e.areas
        .slice()
        .sort((a, b) => a.area.localeCompare(b.area, undefined, { sensitivity: "base" })),
      ingredients: e.ingredients
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" })),
    }))
    .with({ type: "LOADED_ERR" }, (e) => ({
      kind: "Failure",
      cause: e.cause,
    }))
    .otherwise(() => state);

const failure = (state: Failure, event: CatalogEvent, exec: Exec) =>
  match<CatalogEvent, CatalogState>(event)
    .with({ type: "RETRY" }, () => {
      exec({ type: "loadCatalog" });
      return {
        kind: "Loading",
      };
    })
    .otherwise(() => state);

export const catalogReducer: EffectReducer<CatalogState, CatalogEvent, CatalogEffect> = (
  state,
  event,
  exec,
) =>
  match(state)
    .with({ kind: "Loading" }, (s) => loading(s, event))
    .with({ kind: "Failure" }, (s) => failure(s, event, exec))
    .with({ kind: "Ready" }, () => state)
    .exhaustive();

export const getInitialCatalogState: InitialEffectStateGetter<
  CatalogState,
  CatalogEvent,
  CatalogEffect
> = (exec) => {
  exec({ type: "loadCatalog" });
  return { kind: "Loading" };
};
