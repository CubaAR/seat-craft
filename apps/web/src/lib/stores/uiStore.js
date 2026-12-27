import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useUiStore = create(
  persist(
    (set) => ({
      theme: "light",
      mobileNavOpen: false,
      overlay: null,
      setTheme: (theme) =>
        set({ theme: theme === "dark" ? "dark" : "light" }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
      openModal: (payload) => set({ overlay: { type: "modal", ...payload } }),
      openDrawer: (payload) => set({ overlay: { type: "drawer", ...payload } }),
      closeOverlay: () => set({ overlay: null }),
    }),
    {
      name: "seatcraft-ui",
      version: 1,
      migrate: () => ({ theme: "light" }),
      partialize: (state) => ({ theme: state.theme }),
    },
  ),
);
