import { useState } from "react";
import { Moon, Sun } from "lucide-react";
const key = "flowtask-theme";
const root = document.documentElement;
root.dataset.theme =
  localStorage.getItem(key) ??
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

export default function Theme() {
  const [dark, setDark] = useState(root.dataset.theme === "dark");
  const label = dark ? "Use light mode" : "Use dark mode";
  return (
    <button
      className="themeToggle"
      title={label}
      aria-label={label}
      onClick={() => {
        const next = dark ? "light" : "dark";
        root.dataset.theme = next;
        localStorage.setItem(key, next);
        setDark(!dark);
      }}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}
