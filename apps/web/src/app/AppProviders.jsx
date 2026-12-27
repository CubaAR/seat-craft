import { QueryClientProvider } from "@tanstack/react-query";
import { ModalHost } from "@/components/ModalHost";
import { Toaster } from "@/components/ui/sonner";
import { useThemeSync } from "@/lib/hooks/useThemeSync";
import { queryClient } from "@/lib/queryClient";

export function AppProviders({ children }) {
  useThemeSync();

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ModalHost />
      <Toaster />
    </QueryClientProvider>
  );
}
