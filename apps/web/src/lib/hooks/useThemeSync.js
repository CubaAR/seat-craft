import { useEffect } from "react";
import { useUiStore } from "@/lib/stores/uiStore";

export function useThemeSync() {
  const theme = useUiStore((state) => state.theme);

  useEffect(() => {
    const resolvedTheme = theme === "dark" ? "dark" : "light";
    const root = document.documentElement;
    root.classList.toggle("dark", resolvedTheme === "dark");
    root.style.colorScheme = resolvedTheme;
  }, [theme]);
}
