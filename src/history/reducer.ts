import type {
  EffectReducer,
  EffectReducerExec,
  InitialEffectStateGetter,
} from "use-effect-reducer";
import type {
  Failure,
  HistoryEffect,
  HistoryEvent,
  HistoryState,
  Idle,
  Ready,
} from "./state";
import { match } from "ts-pattern";

type Exec = EffectReducerExec<HistoryState, HistoryEvent, HistoryEffect>;

const idle = (state: Idle, event: HistoryEvent): HistoryState =>
  match<HistoryEvent, HistoryState>(event)
    .with({ type: "HYDRATED_OK" }, (e) => {
      return { kind: "Ready", entries: e.entries };
    })
    .with({ type: "HYDRATED_ERR" }, (e) => ({ kind: "Failure", cause: e.cause }))
    .otherwise(() => state);

const failure = (state: Failure, event: HistoryEvent, exec: Exec) =>
  match<HistoryEvent, HistoryState>(event)
    .with({ type: "RESET_HISTORY" }, () => {
      exec({ type: "clearHistory" });
      return { kind: "Ready", entries: [] };
    })
    .otherwise(() => state);

const ready = (state: Ready, event: HistoryEvent, exec: Exec) =>
  match<HistoryEvent, HistoryState>(event)
    .with({ type: "RESET_HISTORY" }, () => {
      exec({ type: "clearHistory" });
      return { kind: "Ready", entries: [] };
    })
    .otherwise(() => state);

export const historyReducer: EffectReducer<HistoryState, HistoryEvent, HistoryEffect> = (
  state,
  event,
  exec,
): HistoryState =>
  match(state)
    .with({ kind: "Idle" }, (s) => idle(s, event))
    .with({ kind: "Failure" }, (s) => failure(s, event, exec))
    .with({ kind: "Ready" }, (s) => ready(s, event, exec))
    .exhaustive();

export const getInitialHistoryState: InitialEffectStateGetter<
  HistoryState,
  HistoryEvent,
  HistoryEffect
> = (exec) => {
  exec({ type: "loadHistory" });
  return { kind: "Idle" };
};
