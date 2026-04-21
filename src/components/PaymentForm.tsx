import { useState } from "react";
import { useCheckout } from "../hooks/useCheckout";
import type { CheckoutOptions, Payment } from "../lib/types";

export interface PaymentFormProps {
  /** Preset amount. If set, the user cannot change it. */
  amount?: number;
  /** Preset phone number. */
  phoneNumber?: string;
  /** Preset description. */
  description?: string;
  /** Currency label shown on the amount input. Default: TZS. */
  currency?: string;
  /** Checkout mode. Default: popup. */
  mode?: CheckoutOptions["mode"];
  /** Called on success. */
  onSuccess?: (payment: Payment) => void;
  /** Called on failure. */
  onFailure?: (error: Error) => void;
  /** Custom button label. */
  buttonLabel?: string;
  /** Custom CSS class for the form container. */
  className?: string;
  /** Style overrides for the form container. */
  style?: React.CSSProperties;
}

const formStyles: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  maxWidth: "400px",
  fontFamily: "inherit",
};

const inputStyles: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: "6px",
  border: "1px solid #D1D5DB",
  fontSize: "15px",
  fontFamily: "inherit",
};

const labelStyles: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  color: "#1D2040",
  display: "flex",
  flexDirection: "column",
  gap: "4px",
};

const buttonStyles: React.CSSProperties = {
  backgroundColor: "#A80754",
  color: "white",
  border: "none",
  borderRadius: "8px",
  padding: "12px 24px",
  fontSize: "16px",
  fontWeight: 600,
  cursor: "pointer",
  marginTop: "8px",
};

const errorStyles: React.CSSProperties = {
  color: "#DC2626",
  fontSize: "13px",
};

/**
 * An inline payment form with amount, phone, and description fields.
 *
 * ```tsx
 * <PaymentForm
 *   amount={10000}
 *   description="Monthly subscription"
 *   onSuccess={(p) => console.log("Paid:", p.reference)}
 * />
 * ```
 */
export function PaymentForm({
  amount: initialAmount,
  phoneNumber: initialPhone = "",
  description: initialDesc = "",
  currency = "TZS",
  mode = "popup",
  onSuccess,
  onFailure,
  buttonLabel = "Pay now",
  className,
  style,
}: PaymentFormProps) {
  const [amount, setAmount] = useState(initialAmount ?? 0);
  const [phoneNumber, setPhoneNumber] = useState(initialPhone);
  const [description, setDescription] = useState(initialDesc);
  const { checkout, loading, error } = useCheckout();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await checkout(
        { description, amount, phoneNumber },
        { mode, onSuccess, onFailure }
      );
    } catch (err) {
      onFailure?.(err instanceof Error ? err : new Error(String(err)));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={className}
      style={{ ...formStyles, ...style }}
    >
      {!initialAmount && (
        <label style={labelStyles}>
          Amount ({currency})
          <input
            type="number"
            min={1}
            value={amount || ""}
            onChange={(e) => setAmount(Number(e.target.value))}
            style={inputStyles}
            required
          />
        </label>
      )}

      <label style={labelStyles}>
        Phone number
        <input
          type="tel"
          placeholder="255712345678"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          style={inputStyles}
          pattern="255[0-9]{9}"
          required
        />
      </label>

      {!initialDesc && (
        <label style={labelStyles}>
          Description
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={inputStyles}
            required
          />
        </label>
      )}

      {error && <span style={errorStyles}>{error.message}</span>}

      <button type="submit" disabled={loading} style={buttonStyles}>
        {loading ? "Processing..." : buttonLabel}
      </button>
    </form>
  );
}
