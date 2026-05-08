import { match } from "ts-pattern";
import { useEffectReducer } from "use-effect-reducer";
import { getInitialHistoryState, historyReducer } from "./reducer";
import { historyEffectMap } from "./effect-map";
import { HistoryGrid } from "./components/HistoryGrid";

export const HistoryComponent = () => {
  const [state] = useEffectReducer(
    historyReducer,
    getInitialHistoryState,
    historyEffectMap,
  );

  return (
    <div>
      {match(state)
        .with({ kind: "Ready" }, ({ entries }) => <HistoryGrid entries={entries} />)
        .with({ kind: "Idle" }, () => <div>Loading</div>)
        .with({ kind: "Failure" }, () => <div>Failure</div>)
        .otherwise(() => null)}
    </div>
  );
};

export default HistoryComponent;
