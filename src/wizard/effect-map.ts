import type { EffectsMap } from "use-effect-reducer";
import type { WizardState } from "./state";
import type { WizardEvent } from "./events";
import type { WizardEffect } from "./effects";
import { filterByMainIngredient, lookupById } from "../api";
import { upsertHistoryEntry } from "../utils/storage/history";
import { HISTORY_KEY } from "../utils/constants";

export const wizardEffectMap: EffectsMap<WizardState, WizardEvent, WizardEffect> = {
  fetchDetail: (_state, effect, dispatch) => {
    let cancelled = false;
    lookupById(effect.id).then((request) => {
      request.match({
        ok: (mealDetail) => {
          if (!cancelled) dispatch({ type: "DETAIL_OK", detail: mealDetail! });
        },
        err: (error) => {
          if (!cancelled) dispatch({ type: "DETAIL_ERR", cause: error });
        },
      });
    });

    return () => {
      cancelled = true;
    };
  },
  fetchPool: (_state, effect, dispatch) => {
    let cancelled = false;
    filterByMainIngredient(effect.ingredient).then((request) => {
      request.match({
        ok: (meals) => {
          if (!cancelled) {
            dispatch({ type: "POOL_OK", pool: meals });
          }
        },
        err: (error) => {
          if (!cancelled) dispatch({ type: "POOL_ERR", cause: error });
        },
      });
    });

    return () => {
      cancelled = true;
    };
  },
  persistEntry: (_state, { entry }, _dispatch) => {
    upsertHistoryEntry({ ...entry, timestamp: Date.now() });
  },
};
