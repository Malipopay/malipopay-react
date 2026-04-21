import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useCheckout } from "../hooks/useCheckout";
import type { CheckoutOptions, CreatePaymentRequest, Payment } from "../lib/types";

export interface CheckoutButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  /** Payment to create when the button is clicked. */
  payment: CreatePaymentRequest;
  /** Checkout mode: redirect, popup, or newtab. Default: popup. */
  mode?: CheckoutOptions["mode"];
  /** Called when the payment completes successfully. */
  onSuccess?: (payment: Payment) => void;
  /** Called when the payment fails. */
  onFailure?: (error: Error) => void;
  /** Called when the user cancels. */
  onCancel?: () => void;
  /** Content inside the button. Defaults to "Pay TZS {amount}". */
  children?: ReactNode;
  /** Label to show while the payment is being created. Default: "Processing...". */
  loadingLabel?: ReactNode;
}

const defaultStyles: React.CSSProperties = {
  backgroundColor: "#A80754",
  color: "white",
  border: "none",
  borderRadius: "8px",
  padding: "12px 24px",
  fontSize: "16px",
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: "inherit",
};

/**
 * A button that creates a payment and opens the checkout flow.
 *
 * ```tsx
 * <CheckoutButton
 *   payment={{ description: "Order #1234", amount: 10000, phoneNumber: "255712345678" }}
 *   onSuccess={(p) => console.log("Paid:", p.reference)}
 * >
 *   Pay TZS 10,000
 * </CheckoutButton>
 * ```
 */
export function CheckoutButton({
  payment,
  mode = "popup",
  onSuccess,
  onFailure,
  onCancel,
  children,
  loadingLabel = "Processing...",
  style,
  disabled,
  ...rest
}: CheckoutButtonProps) {
  const { checkout, loading } = useCheckout();

  const handleClick = async () => {
    try {
      await checkout(payment, { mode, onSuccess, onFailure, onCancel });
    } catch (err) {
      onFailure?.(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const label =
    children ??
    `Pay ${payment.amount.toLocaleString()} ${(payment as { currency?: string }).currency ?? "TZS"}`;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || loading}
      style={{ ...defaultStyles, ...style }}
      {...rest}
    >
      {loading ? loadingLabel : label}
    </button>
  );
}
