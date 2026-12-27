import { Toaster as SonnerToaster } from "sonner";
import { useUiStore } from "@/lib/stores/uiStore";

export function Toaster() {
  const theme = useUiStore((state) => state.theme);

  return (
    <SonnerToaster
      theme={theme}
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{
        duration: 4000,
      }}
    />
  );
}
