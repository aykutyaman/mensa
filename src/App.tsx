import { useState } from "react";
import "./App.css";
import { CatalogProvider } from "./catalog";
import { WizardLayout } from "./ui/WizardLayout";
import { match } from "ts-pattern";
import WizardComponent from "./wizard/Wizard";
import HistoryComponent from "./history/History";
import { WizardProvider } from "./wizard/wizard-provider";

// "52796"
function App() {
  const [tab, setTab] = useState<"recommend" | "history">("recommend");

  return (
    <CatalogProvider>
      <WizardProvider>
        <WizardLayout active={tab} onTabChange={setTab}>
          {match(tab)
            .with("recommend", () => <WizardComponent />)
            .with("history", () => (
              <HistoryComponent onCta={() => setTab("recommend")} />
            ))
            .exhaustive()}
        </WizardLayout>
      </WizardProvider>
    </CatalogProvider>
  );
}

export default App;
