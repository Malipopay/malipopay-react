import { describe, it, expect } from "vitest";
import {
  MalipopayError,
  CheckoutCancelledError,
  CheckoutTimeoutError,
} from "../src/lib/errors";

describe("Errors", () => {
  it("MalipopayError has correct properties", () => {
    const e = new MalipopayError("test", 500, 1001);
    expect(e.message).toBe("test");
    expect(e.statusCode).toBe(500);
    expect(e.code).toBe(1001);
    expect(e.name).toBe("MalipopayError");
    expect(e instanceof Error).toBe(true);
  });

  it("CheckoutCancelledError has correct name", () => {
    const e = new CheckoutCancelledError();
    expect(e.name).toBe("CheckoutCancelledError");
    expect(e instanceof MalipopayError).toBe(true);
  });

  it("CheckoutTimeoutError has correct name", () => {
    const e = new CheckoutTimeoutError();
    expect(e.name).toBe("CheckoutTimeoutError");
    expect(e instanceof MalipopayError).toBe(true);
  });
});
