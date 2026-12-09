import { createContext, useContext } from "react";

export const PublicLayoutContext = createContext(null);

export function usePublicLayout() {
  const context = useContext(PublicLayoutContext);
  if (!context) {
    throw new Error("usePublicLayout must be used inside PublicLayout");
  }
  return context;
}
