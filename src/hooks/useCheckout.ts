import { useCallback, useState } from "react";
import { usePayment } from "./usePayment";
import { usePaymentStatus } from "./usePaymentStatus";
import type { CheckoutOptions, CreatePaymentRequest, Payment } from "../lib/types";

export interface UseCheckoutResult {
  payment: Payment | null;
  loading: boolean;
  error: Error | null;
  checkout: (request: CreatePaymentRequest, options?: CheckoutOptions) => Promise<Payment>;
  reset: () => void;
}

function openPaymentWindow(url: string, mode: "popup" | "newtab"): Window | null {
  if (mode === "popup") {
    const width = 480;
    const height = 720;
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;
    return window.open(
      url,
      "malipopay-checkout",
      `width=${width},height=${height},left=${left},top=${top}`
    );
  }
  return window.open(url, "_blank");
}

/**
 * Full checkout flow: creates a payment, opens the payment link, and polls
 * the status until completion.
 */
export function useCheckout(): UseCheckoutResult {
  const { createPayment, loading: createLoading, error: createError, reset: resetPayment } = usePayment();
  const [payment, setPayment] = useState<Payment | null>(null);
  const [polling, setPolling] = useState(false);
  const [callbacks, setCallbacks] = useState<CheckoutOptions | null>(null);

  usePaymentStatus({
    reference: polling ? payment?.reference ?? null : null,
    onFinal: (finalPayment) => {
      setPolling(false);
      setPayment(finalPayment);
      if (finalPayment.status === "COMPLETED") {
        callbacks?.onSuccess?.(finalPayment);
      } else if (finalPayment.status === "CANCELLED") {
        callbacks?.onCancel?.();
      } else {
        callbacks?.onFailure?.(
          new Error(`Payment ${finalPayment.status.toLowerCase()}`)
        );
      }
    },
  });

  const checkout = useCallback(
    async (
      request: CreatePaymentRequest,
      options: CheckoutOptions = {}
    ): Promise<Payment> => {
      setCallbacks(options);
      const mode = options.mode ?? "popup";

      const result = await createPayment(request);
      setPayment(result);

      if (result.link) {
        if (mode === "redirect") {
          window.location.href = result.link;
          return result;
        }
        openPaymentWindow(result.link, mode);
      }

      setPolling(true);
      return result;
    },
    [createPayment]
  );

  const reset = useCallback(() => {
    setPayment(null);
    setPolling(false);
    setCallbacks(null);
    resetPayment();
  }, [resetPayment]);

  return {
    payment,
    loading: createLoading,
    error: createError,
    checkout,
    reset,
  };
}
