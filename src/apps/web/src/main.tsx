import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "./index.css";

const ROOT_ELEMENT_ID = "root";
const ROOT_ELEMENT_MISSING = `index.html has no #${ROOT_ELEMENT_ID} element to render the app into.`;

const rootElement = document.getElementById(ROOT_ELEMENT_ID);
if (rootElement === null) throw new Error(ROOT_ELEMENT_MISSING);

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
