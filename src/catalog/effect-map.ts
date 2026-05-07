import type { EffectsMap } from "use-effect-reducer";
import type { CatalogEffect, CatalogEvent, CatalogState } from "./reducer";
import { listAllArea, listAllIngredients } from "../api";
import { Result } from "better-result";

export const catalogEffectMap: EffectsMap<CatalogState, CatalogEvent, CatalogEffect> = {
  loadCatalog: (_state, _effect, dispatch) => {
    Promise.all([listAllArea(), listAllIngredients()]).then(([areasR, ingredientsR]) => {
      Result.gen(function* () {
        const areas = yield* areasR;
        const ingredients = yield* ingredientsR;
        return Result.ok({ areas, ingredients });
      }).match({
        ok: ({ areas, ingredients }) => {
          dispatch({ type: "LOADED_OK", areas, ingredients });
        },
        err: (error) => {
          dispatch({ type: "LOADED_ERR", cause: error });
        },
      });
    });
  },
};
