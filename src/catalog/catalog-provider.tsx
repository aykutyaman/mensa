import { type PropsWithChildren } from "react";
import { catalogReducer, getInitialCatalogState } from "./reducer";
import { useEffectReducer } from "use-effect-reducer";
import { catalogEffectMap } from "./effect-map";
import { CatalogContext } from "./context";

export const CatalogProvider = ({ children }: PropsWithChildren) => {
  const tuple = useEffectReducer(
    catalogReducer,
    getInitialCatalogState,
    catalogEffectMap,
  );

  return <CatalogContext.Provider value={tuple}>{children}</CatalogContext.Provider>;
};
