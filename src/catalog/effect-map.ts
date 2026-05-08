import type { EffectsMap } from "use-effect-reducer";
import type { CatalogEffect, CatalogEvent, CatalogState } from "./reducer";
import { listAllArea, listAllIngredients } from "../api";
import { Result } from "better-result";
import { z } from "zod";
import { Cuisine, Ingredient } from "../models/domain";
import { readStorageItem, writeToStorage } from "../utils/storage";
import { CATALOG_KEY } from "../utils/constants";

export const Catalog = z.object({
  areas: z.array(Cuisine),
  ingredients: z.array(Ingredient),
});

export const catalogEffectMap: EffectsMap<CatalogState, CatalogEvent, CatalogEffect> = {
  loadCatalog: (_state, _effect, dispatch) => {
    const fetchFresh = () => {
      Promise.all([listAllArea(), listAllIngredients()]).then(
        ([areasR, ingredientsR]) => {
          Result.gen(function* () {
            const areas = yield* areasR;
            const ingredients = yield* ingredientsR;
            return Result.ok({ areas, ingredients });
          }).match({
            ok: ({ areas, ingredients }) => {
              dispatch({ type: "LOADED_OK", areas, ingredients });
              writeToStorage(CATALOG_KEY, { areas, ingredients });
            },
            err: (error) => {
              dispatch({ type: "LOADED_ERR", cause: error });
            },
          });
        },
      );
    };
    const catalogFromStorage = readStorageItem(
      CATALOG_KEY,
      Catalog.nullable(),
      "storage",
      null,
    );

    catalogFromStorage.match({
      ok: (catalog) => {
        if (catalog === null) {
          fetchFresh();
        } else {
          dispatch({
            type: "LOADED_OK",
            areas: catalog.areas,
            ingredients: catalog.ingredients,
          });
        }
      },
      err: (_error) => {
        // TODO: log the error
        fetchFresh();
      },
    });
  },
};
