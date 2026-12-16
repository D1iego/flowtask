import { LanguageProvider } from "./Language";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import Access from "./Access";
import "./language.css";
createRoot(document.getElementById("root")!).render(
  <LanguageProvider>
    <Access />
  </LanguageProvider>,
);
import "./theme.css";
