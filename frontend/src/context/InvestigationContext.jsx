import { createContext, useContext } from "react";

const InvestigationContext = createContext(null);

export function InvestigationProvider({ value, children }) {
  return <InvestigationContext.Provider value={value}>{children}</InvestigationContext.Provider>;
}

export function useInvestigation() {
  const ctx = useContext(InvestigationContext);
  if (!ctx) {
    throw new Error("useInvestigation must be used within InvestigationProvider");
  }
  return ctx;
}

export function useInvestigationOptional() {
  return useContext(InvestigationContext);
}
