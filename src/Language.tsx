import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { es } from "./es";

type Language = "en" | "es";
const storageKey = "flowtask-language";
const Context = createContext<{
  lang: Language;
  setLang: (next: Language) => void;
} | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(storageKey);
    return saved === "es" || saved === "en"
      ? saved
      : navigator.language.startsWith("es")
        ? "es"
        : "en";
  });
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      "FlowTask · " + (lang === "es" ? es.Workspace : "Workspace");
  }, [lang]);
  return (
    <Context.Provider value={{ lang, setLang }}>{children}</Context.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("Missing LanguageProvider");
  const isSpanish = ctx.lang === "es";
  const tr = (text: string) =>
    isSpanish && Object.hasOwn(es, text) ? es[text] : text;
  const count = (n: number, one: string, many: string) =>
    n + " " + tr(n === 1 ? one : many);
  return {
    ...ctx,
    tr,
    count,
    isSpanish,
    locale: isSpanish ? "es-PE" : "en-US",
  };
}

export function LanguageSwitch() {
  const { lang, setLang, tr } = useLanguage();
  return (
    <div className="languages" role="group" aria-label={tr("Language")}>
      {(["en", "es"] as const).map((code) => (
        <button
          type="button"
          key={code}
          lang={code}
          title={code === "en" ? "English" : "Español"}
          aria-pressed={lang === code}
          onClick={() => {
            setLang(code);
            localStorage.setItem(storageKey, code);
          }}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
