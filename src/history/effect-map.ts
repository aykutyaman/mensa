import type { EffectsMap } from "use-effect-reducer";
import type { HistoryEffect, HistoryEvent, HistoryState } from "./state";
import { readStorageItem, removeStorageItem } from "../utils/storage";
import { History } from "../models/domain";
import { HISTORY_KEY } from "../utils/constants";

export const historyEffectMap: EffectsMap<HistoryState, HistoryEvent, HistoryEffect> = {
  loadHistory: (_state, _event, dispatch) => {
    const result = readStorageItem(HISTORY_KEY, History, "storage", []);
    result.match({
      ok: (history) => {
        dispatch({ type: "HYDRATED_OK", entries: history });
      },
      err: (error) => {
        dispatch({ type: "HYDRATED_ERR", cause: error });
      },
    });
  },
  clearHistory: (_state, _event, _dispatch) => {
    // TODO: log write failure
    removeStorageItem(HISTORY_KEY);
  },
};
