import type { IframeHTMLAttributes } from "react";

export interface PaymentLinkEmbedProps
  extends Omit<IframeHTMLAttributes<HTMLIFrameElement>, "src"> {
  /** The payment link URL returned from your backend. */
  link: string;
  /** Height of the embedded iframe. Default: 600. */
  height?: number | string;
}

const defaultStyles: React.CSSProperties = {
  width: "100%",
  border: "none",
  borderRadius: "12px",
  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.08)",
};

/**
 * Embed a Malipopay payment link as an iframe.
 *
 * ```tsx
 * <PaymentLinkEmbed link={payment.link} height={700} />
 * ```
 */
export function PaymentLinkEmbed({
  link,
  height = 600,
  style,
  title = "Malipopay checkout",
  ...rest
}: PaymentLinkEmbedProps) {
  return (
    <iframe
      src={link}
      title={title}
      style={{ ...defaultStyles, height, ...style }}
      allow="payment"
      {...rest}
    />
  );
}
