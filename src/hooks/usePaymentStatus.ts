import { useCallback, useEffect, useRef, useState } from "react";
import { useMalipopayContext } from "../lib/context";
import type { Payment, PaymentStatus } from "../lib/types";

export interface UsePaymentStatusOptions {
  /** Payment reference to poll (null disables polling). */
  reference: string | null;
  /** Polling interval in milliseconds. Default: 3000 (3 seconds). */
  interval?: number;
  /** Stop polling automatically once status is one of these. Default: COMPLETED/FAILED/CANCELLED/REVERSED. */
  terminalStatuses?: PaymentStatus[];
  /** Maximum total polling duration in ms. Default: 5 minutes. */
  timeout?: number;
  /** Called when status transitions to a terminal state. */
  onFinal?: (payment: Payment) => void;
}

export interface UsePaymentStatusResult {
  status: PaymentStatus | null;
  payment: Payment | null;
  error: Error | null;
  polling: boolean;
}

const DEFAULT_TERMINAL: PaymentStatus[] = [
  "COMPLETED",
  "FAILED",
  "CANCELLED",
  "REVERSED",
];

/**
 * Poll a payment's status until it reaches a terminal state (completed,
 * failed, cancelled, reversed) or timeout is reached.
 *
 * This hook calls `${apiUrl}/{reference}/status` on your backend, which
 * should proxy to `client.payments.verify(reference)` using the server
 * SDK and return the payment object.
 */
export function usePaymentStatus({
  reference,
  interval = 3000,
  terminalStatuses = DEFAULT_TERMINAL,
  timeout = 5 * 60 * 1000,
  onFinal,
}: UsePaymentStatusOptions): UsePaymentStatusResult {
  const { apiUrl, fetch: doFetch } = useMalipopayContext();
  const [status, setStatus] = useState<PaymentStatus | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [polling, setPolling] = useState(false);

  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  const fetchStatus = useCallback(async (): Promise<Payment | null> => {
    if (!reference) return null;
    const res = await doFetch(`${apiUrl}/${encodeURIComponent(reference)}/status`);
    if (!res.ok) {
      throw new Error(`Status check failed: HTTP ${res.status}`);
    }
    const data = (await res.json()) as Payment | { data: Payment };
    return "data" in data && data.data ? (data.data as Payment) : (data as Payment);
  }, [apiUrl, reference, doFetch]);

  useEffect(() => {
    if (!reference) {
      setPolling(false);
      return;
    }

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const startTime = Date.now();
    setPolling(true);
    setError(null);

    const poll = async () => {
      if (cancelled) return;

      try {
        const result = await fetchStatus();
        if (cancelled || !result) return;

        setPayment(result);
        setStatus(result.status);

        if (terminalStatuses.includes(result.status)) {
          setPolling(false);
          onFinalRef.current?.(result);
          return;
        }

        if (Date.now() - startTime >= timeout) {
          setPolling(false);
          setError(new Error("Payment status polling timed out"));
          return;
        }

        timeoutId = setTimeout(poll, interval);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err : new Error(String(err)));
        timeoutId = setTimeout(poll, interval);
      }
    };

    void poll();

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
      setPolling(false);
    };
  }, [reference, interval, timeout, terminalStatuses, fetchStatus]);

  return { status, payment, error, polling };
}
