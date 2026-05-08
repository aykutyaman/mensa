import { type PropsWithChildren } from "react";
import { useEffectReducer } from "use-effect-reducer";
import { wizardEffectMap } from "./effect-map";
import { WizardContext } from "./context";
import { wizardReducer, getInitialWizardState } from "./reducer";

export const WizardProvider = ({ children }: PropsWithChildren) => {
  const tuple = useEffectReducer(wizardReducer, getInitialWizardState, wizardEffectMap);

  return <WizardContext.Provider value={tuple}>{children}</WizardContext.Provider>;
};
