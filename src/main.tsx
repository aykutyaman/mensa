import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import Playground from "./Playground.tsx";

window.addEventListener("hashchange", () => location.reload());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {window.location.hash === "#playground" ? <Playground /> : <App />}
  </StrictMode>,
);
