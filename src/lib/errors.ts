export class MalipopayError extends Error {
  public readonly statusCode?: number;
  public readonly code?: number;

  constructor(message: string, statusCode?: number, code?: number) {
    super(message);
    this.name = "MalipopayError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export class CheckoutCancelledError extends MalipopayError {
  constructor() {
    super("Checkout was cancelled by the user");
    this.name = "CheckoutCancelledError";
  }
}

export class CheckoutTimeoutError extends MalipopayError {
  constructor() {
    super("Checkout timed out waiting for payment status");
    this.name = "CheckoutTimeoutError";
  }
}
