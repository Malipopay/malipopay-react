export type PaymentStatus =
  | "PENDING"
  | "COMPLETED"
  | "FAILED"
  | "REVERSED"
  | "CANCELLED";

export type PaymentEnvironment = "production" | "uat";

export interface Payment {
  reference: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  link?: string;
  customer?: {
    phoneNumber?: string;
    firstname?: string;
    lastname?: string;
    email?: string;
  };
}

export interface MalipopayProviderProps {
  /**
   * Backend URL that creates payments using the server-side SDK.
   *
   * The React SDK does NOT take an API key directly — that would expose it
   * in the browser. Instead, your backend creates payments with the server
   * SDK and returns the reference/link for the frontend to display.
   */
  apiUrl?: string;

  /**
   * Environment for public assets and payment link URLs.
   */
  environment?: PaymentEnvironment;

  /**
   * Custom fetch implementation (e.g., for auth, CSRF tokens).
   */
  fetch?: typeof fetch;

  children?: React.ReactNode;
}

export interface CreatePaymentRequest {
  description: string;
  amount: number;
  phoneNumber: string;
  reference?: string;
  currency?: string;
}

export interface CheckoutOptions {
  /**
   * How the payment link should open.
   * - "redirect": navigate current window
   * - "popup": open in a centered popup window
   * - "newtab": open in a new tab
   */
  mode?: "redirect" | "popup" | "newtab";
  onSuccess?: (payment: Payment) => void;
  onFailure?: (error: Error) => void;
  onCancel?: () => void;
}
