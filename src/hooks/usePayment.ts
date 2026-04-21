import { useCallback, useState } from "react";
import { useMalipopayContext } from "../lib/context";
import { MalipopayError } from "../lib/errors";
import type { CreatePaymentRequest, Payment } from "../lib/types";

export interface UsePaymentResult {
  /** The most recent payment response. */
  payment: Payment | null;
  /** Error from the most recent create call, if any. */
  error: Error | null;
  /** True while a create request is in flight. */
  loading: boolean;
  /**
   * Create a payment by calling your backend (which then calls Malipopay
   * with the server-side SDK).
   */
  createPayment: (request: CreatePaymentRequest) => Promise<Payment>;
  /** Reset the state. */
  reset: () => void;
}

/**
 * Creates a payment by calling your configured backend endpoint.
 *
 * The backend should use the server-side Malipopay SDK (Node.js, Python,
 * PHP, etc.) to create the payment and return the resulting object —
 * including `reference` and `link`. The React SDK never sends your
 * secret API key from the browser.
 */
export function usePayment(): UsePaymentResult {
  const { apiUrl, fetch: doFetch } = useMalipopayContext();
  const [payment, setPayment] = useState<Payment | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(false);

  const createPayment = useCallback(
    async (request: CreatePaymentRequest): Promise<Payment> => {
      setLoading(true);
      setError(null);
      try {
        const res = await doFetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(request),
        });

        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as {
            message?: string;
            code?: number;
          };
          throw new MalipopayError(
            body.message || `Payment creation failed (HTTP ${res.status})`,
            res.status,
            body.code
          );
        }

        const data = (await res.json()) as Payment | { data: Payment };
        const result =
          "data" in data && data.data
            ? (data.data as Payment)
            : (data as Payment);
        setPayment(result);
        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [apiUrl, doFetch]
  );

  const reset = useCallback(() => {
    setPayment(null);
    setError(null);
    setLoading(false);
  }, []);

  return { payment, error, loading, createPayment, reset };
}
