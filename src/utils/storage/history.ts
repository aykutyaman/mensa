import { readStorageItem, writeToStorage } from ".";
import { History, type HistoryEntry } from "../../models/domain";
import { HISTORY_KEY } from "../constants";

export const upsertHistoryEntry = (entry: HistoryEntry) =>
  readStorageItem(HISTORY_KEY, History, "storage", []).andThen((history) => {
    const filtered = history.filter((item) => item.mealId !== entry.mealId);
    return writeToStorage(HISTORY_KEY, [...filtered, entry]);
  });
