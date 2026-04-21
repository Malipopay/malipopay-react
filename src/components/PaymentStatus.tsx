import { usePaymentStatus } from "../hooks/usePaymentStatus";
import type { Payment, PaymentStatus as PaymentStatusType } from "../lib/types";

export interface PaymentStatusProps {
  reference: string;
  interval?: number;
  timeout?: number;
  onFinal?: (payment: Payment) => void;
  renderStatus?: (status: PaymentStatusType | null, payment: Payment | null) => React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const containerStyles: React.CSSProperties = {
  padding: "16px 20px",
  borderRadius: "12px",
  fontFamily: "inherit",
  display: "flex",
  alignItems: "center",
  gap: "12px",
};

const statusStyles: Record<PaymentStatusType, React.CSSProperties> = {
  PENDING: { backgroundColor: "#FEF3C7", color: "#92400E" },
  COMPLETED: { backgroundColor: "#D1FAE5", color: "#065F46" },
  FAILED: { backgroundColor: "#FEE2E2", color: "#991B1B" },
  REVERSED: { backgroundColor: "#FEE2E2", color: "#991B1B" },
  CANCELLED: { backgroundColor: "#F3F4F6", color: "#4B5563" },
};

const statusLabels: Record<PaymentStatusType, string> = {
  PENDING: "Waiting for payment...",
  COMPLETED: "Payment completed",
  FAILED: "Payment failed",
  REVERSED: "Payment reversed",
  CANCELLED: "Payment cancelled",
};

/**
 * Display the live status of a payment by polling the backend.
 *
 * ```tsx
 * <PaymentStatus
 *   reference={payment.reference}
 *   onFinal={(p) => console.log("Done:", p.status)}
 * />
 * ```
 */
export function PaymentStatus({
  reference,
  interval,
  timeout,
  onFinal,
  renderStatus,
  className,
  style,
}: PaymentStatusProps) {
  const { status, payment } = usePaymentStatus({
    reference,
    interval,
    timeout,
    onFinal,
  });

  if (renderStatus) return <>{renderStatus(status, payment)}</>;

  const currentStatus = status ?? "PENDING";
  const statusStyle = statusStyles[currentStatus];
  const label = statusLabels[currentStatus];

  return (
    <div
      className={className}
      style={{ ...containerStyles, ...statusStyle, ...style }}
    >
      <span style={{ fontWeight: 600 }}>{label}</span>
      {payment && (
        <span style={{ opacity: 0.8, fontSize: "14px" }}>
          {payment.reference}
        </span>
      )}
    </div>
  );
}
