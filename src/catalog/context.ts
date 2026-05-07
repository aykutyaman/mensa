import { createContext, useContext, type Dispatch } from "react";
import { type CatalogEvent, type CatalogState } from "./reducer";

export const CatalogContext = createContext<
  [CatalogState, Dispatch<CatalogEvent>] | null
>(null);

export const useCatalog = () => {
  const context = useContext(CatalogContext);
  if (context === null)
    throw new Error("useCatalog must be used within <CatalogProvider>");
  return context;
};
