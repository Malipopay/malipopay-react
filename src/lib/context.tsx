import { createContext, useContext, useMemo } from "react";
import type {
  MalipopayProviderProps,
  PaymentEnvironment,
} from "./types";

const PAY_URLS = {
  production: "https://pay.malipopay.co.tz",
  uat: "https://pay-uat.malipopay.co.tz",
} as const;

export interface MalipopayContextValue {
  apiUrl: string;
  environment: PaymentEnvironment;
  payUrl: string;
  fetch: typeof fetch;
}

const MalipopayContext = createContext<MalipopayContextValue | null>(null);

export function MalipopayProvider({
  apiUrl = "/api/payments",
  environment = "production",
  fetch: customFetch,
  children,
}: MalipopayProviderProps) {
  const value = useMemo<MalipopayContextValue>(
    () => ({
      apiUrl,
      environment,
      payUrl: PAY_URLS[environment],
      fetch:
        customFetch ||
        (typeof window !== "undefined" ? window.fetch.bind(window) : fetch),
    }),
    [apiUrl, environment, customFetch]
  );

  return (
    <MalipopayContext.Provider value={value}>
      {children}
    </MalipopayContext.Provider>
  );
}

export function useMalipopayContext(): MalipopayContextValue {
  const ctx = useContext(MalipopayContext);
  if (!ctx) {
    throw new Error(
      "useMalipopay must be used within a <MalipopayProvider>. Wrap your app with <MalipopayProvider apiUrl='/api/payments'>."
    );
  }
  return ctx;
}
