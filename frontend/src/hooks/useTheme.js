import { useState, useEffect } from "react";

export const useTheme = () => {
  const [theme, setTheme] = useState(() => {
    // Default to dark mode if not set, or read from localStorage
    const saved = localStorage.getItem("taskown_theme");
    if (saved) return saved;
    
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    return systemPrefersDark ? "dark" : "light";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    
    if (theme === "dark") {
      root.classList.remove("light");
      root.classList.add("dark");
      document.body.style.backgroundColor = "#0d0e12";
      document.body.style.color = "#f3f4f6";
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
      document.body.style.backgroundColor = "#f9fafb";
      document.body.style.color = "#111827";
    }
    
    localStorage.setItem("taskown_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return { theme, isDark: theme === "dark", toggleTheme };
};
export default useTheme;
