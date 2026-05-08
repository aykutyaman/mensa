import { createContext, useContext, type Dispatch } from "react";
import { type WizardEvent } from "./events";
import { type WizardState } from "./state";

export const WizardContext = createContext<[WizardState, Dispatch<WizardEvent>] | null>(
  null,
);

export const useWizard = () => {
  const context = useContext(WizardContext);
  if (context === null) throw new Error("useWizard must be used within <WizardProvider>");
  return context;
};
