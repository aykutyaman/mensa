import { match, P } from "ts-pattern";
import type { Failure as FailureState } from "../state";
import {
  AllRecipiesShown,
  NoMatchingRecipes,
  ParsingFailure,
  ApiError,
  NetworkError,
  InvalidJSON,
  StorageWriteFailed,
} from "../../models/errors";
import { EmptyState, ErrorState } from "../../ui/StatusPanel";
import { Button } from "../../ui/Button";
import { useWizard } from "../context";
import { prettifyError } from "zod/v4/core";

type Props = {
  state: FailureState;
};

export const Failure = ({ state }: Props) => {
  console.log({ state });
  const [_, dispatch] = useWizard();
  return (
    <div>
      {match(state.cause)
        .with(P.instanceOf(NoMatchingRecipes), () => (
          <EmptyState
            title={
              <>
                No <span className="text-coral">{state.area}</span> recipes use{" "}
                <span className="text-coral">{state.ingredient}</span>.
              </>
            }
            body="The intersection is empty. Try a different ingredient."
            actions={
              <>
                <Button
                  variant="primary"
                  icon="arrow-left"
                  onClick={() => dispatch({ type: "RETRY" })}
                >
                  Try another ingredient
                </Button>
                <Button
                  variant="outline"
                  icon="refresh"
                  onClick={() => dispatch({ type: "START_OVER" })}
                >
                  Start over
                </Button>
              </>
            }
          />
        ))
        .with(P.instanceOf(AllRecipiesShown), () => (
          <EmptyState
            icon="check-circle"
            title={
              <>
                You have seen every <span className="text-coral">{state.area}</span>{" "}
                recipe with <span className="text-coral">{state.ingredient}</span>.
              </>
            }
            body="That's the full list — try a different ingredient, or start a new search."
            actions={
              <>
                <Button
                  variant="primary"
                  icon="arrow-left"
                  onClick={() => dispatch({ type: "RETRY" })}
                >
                  Try another ingredient
                </Button>
                <Button
                  variant="outline"
                  icon="refresh"
                  onClick={() => dispatch({ type: "START_OVER" })}
                >
                  Start over
                </Button>
              </>
            }
          />
        ))
        .with(P.instanceOf(ParsingFailure), (e) => (
          <ErrorState
            title="Something went wrong."
            body={`We hit an unexpected ${e.origin}. Please try again.`}
            actions={<Button onClick={() => dispatch({ type: "RETRY" })}>Retry</Button>}
            footer={
              <div className="text-left">
                <div className="text-xs font-medium text-ink-3 mb-2">Diagnostic</div>
                <pre className="font-mono text-[11.5px] text-ink-4">
                  {e.origin}: <pre>{prettifyError(e)}</pre>
                </pre>
              </div>
            }
          />
        ))
        .with(P.instanceOf(ApiError), (e) => (
          <ErrorState
            title="The recipe service returned an error."
            body={
              <>
                Status{" "}
                <span className="font-mono text-[12.5px] text-ink-2 bg-bg-soft px-2 py-0.5 rounded-md border border-border">
                  {e.status}
                </span>{" "}
                — {e.message || "no detail provided"}
              </>
            }
            actions={
              <>
                <Button
                  variant="primary"
                  icon="refresh"
                  onClick={() => dispatch({ type: "RETRY" })}
                >
                  Retry
                </Button>
                <Button
                  variant="outline"
                  onClick={() => dispatch({ type: "START_OVER" })}
                >
                  Start over
                </Button>
              </>
            }
            footer={
              <div className="text-left">
                <div className="text-xs font-medium text-ink-3 mb-2">Diagnostic</div>
                <div className="font-mono text-[11.5px] text-ink-4 leading-[1.7] space-y-0.5">
                  <div>
                    <span className="text-ink-5">status</span>{" "}
                    <span className="text-bad">{e.status}</span>
                  </div>
                  <div>
                    <span className="text-ink-5">message</span> {e.message}
                  </div>
                </div>
              </div>
            }
          />
        ))
        .with(P.instanceOf(NetworkError), (e) => (
          <ErrorState
            title="Couldn't reach the server."
            body="The request didn't come back. Check your connection and try again."
            actions={
              <>
                <Button
                  variant="primary"
                  icon="refresh"
                  onClick={() => dispatch({ type: "RETRY" })}
                >
                  Retry
                </Button>
                <Button
                  variant="outline"
                  onClick={() => dispatch({ type: "START_OVER" })}
                >
                  Start over
                </Button>
              </>
            }
            footer={
              <div className="text-left">
                <div className="text-xs font-medium text-ink-3 mb-2">Diagnostic</div>
                <div className="font-mono text-[11.5px] text-ink-4 leading-[1.7] space-y-0.5">
                  <div>
                    <span className="text-ink-5">status</span>{" "}
                    <span className="text-bad">NETWORK_ERROR</span>
                  </div>
                  <div>
                    <span className="text-ink-5">message</span> {e.message}
                  </div>
                </div>
              </div>
            }
          />
        ))
        .with(P.instanceOf(InvalidJSON), (e) => (
          <ErrorState
            title="Couldn't read the data."
            body="Something came back malformed. Try again or start over."
            actions={
              <>
                <Button
                  variant="primary"
                  icon="refresh"
                  onClick={() => dispatch({ type: "RETRY" })}
                >
                  Retry
                </Button>
                <Button
                  variant="outline"
                  onClick={() => dispatch({ type: "START_OVER" })}
                >
                  Start over
                </Button>
              </>
            }
            footer={
              <div className="text-left">
                <div className="text-xs font-medium text-ink-3 mb-2">Diagnostic</div>
                <div className="font-mono text-[11.5px] text-ink-4 leading-[1.7] space-y-0.5">
                  <div>
                    <span className="text-ink-5">status</span>{" "}
                    <span className="text-bad">INVALID_JSON</span>
                  </div>
                  <div>
                    <span className="text-ink-5">message</span> {e.message}
                  </div>
                </div>
              </div>
            }
          />
        ))
        .with(P.instanceOf(StorageWriteFailed), (e) => (
          <ErrorState
            title="Couldn't save to your device."
            body="Storage isn't available right now. Your last choice wasn't recorded."
            actions={
              <Button
                variant="outline"
                onClick={() => dispatch({ type: "START_OVER" })}
              >
                Start over
              </Button>
            }
            footer={
              <div className="text-left">
                <div className="text-xs font-medium text-ink-3 mb-2">Diagnostic</div>
                <div className="font-mono text-[11.5px] text-ink-4 leading-[1.7] space-y-0.5">
                  <div>
                    <span className="text-ink-5">status</span>{" "}
                    <span className="text-bad">STORAGE_WRITE_FAILED</span>
                  </div>
                  <div>
                    <span className="text-ink-5">key</span> {e.key}
                  </div>
                </div>
              </div>
            }
          />
        ))
        .exhaustive()}
    </div>
  );
};

export default Failure;
