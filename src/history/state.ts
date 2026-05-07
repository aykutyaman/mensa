import type { HistoryEntry } from "../models/domain";
import type { AppError } from "../models/errors";

// ----------- state ---------------------

export type Idle = {
  kind: "Idle";
};

export type Failure = { kind: "Failure"; cause: AppError };

export type Ready = { kind: "Ready"; entries: HistoryEntry[] };

export type HistoryState = Idle | Failure | Ready;

// ------------- event -------------------
export type HistoryEvent =
  | { type: "HYDRATED_OK"; entries: HistoryEntry[] }
  | { type: "HYDRATED_ERR"; cause: AppError }
  | { type: "RESET_HISTORY" };

// ------------ effects -----------------
export type HistoryEffect = { type: "loadHistory" } | { type: "clearHistory" };
