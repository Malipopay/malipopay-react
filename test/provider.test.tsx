import { describe, it, expect } from "vitest";
import { render, renderHook } from "@testing-library/react";
import { MalipopayProvider, useMalipopayContext } from "../src/lib/context";

describe("MalipopayProvider", () => {
  it("provides context values", () => {
    const { result } = renderHook(() => useMalipopayContext(), {
      wrapper: ({ children }) => (
        <MalipopayProvider apiUrl="/custom/api">{children}</MalipopayProvider>
      ),
    });

    expect(result.current.apiUrl).toBe("/custom/api");
    expect(result.current.environment).toBe("production");
    expect(result.current.payUrl).toBe("https://pay.malipopay.co.tz");
  });

  it("uses UAT URL when environment is uat", () => {
    const { result } = renderHook(() => useMalipopayContext(), {
      wrapper: ({ children }) => (
        <MalipopayProvider environment="uat">{children}</MalipopayProvider>
      ),
    });

    expect(result.current.environment).toBe("uat");
    expect(result.current.payUrl).toBe("https://pay-uat.malipopay.co.tz");
  });

  it("uses default apiUrl when not provided", () => {
    const { result } = renderHook(() => useMalipopayContext(), {
      wrapper: ({ children }) => (
        <MalipopayProvider>{children}</MalipopayProvider>
      ),
    });

    expect(result.current.apiUrl).toBe("/api/payments");
  });

  it("renders children", () => {
    const { getByText } = render(
      <MalipopayProvider>
        <div>hello</div>
      </MalipopayProvider>
    );
    expect(getByText("hello")).toBeInTheDocument();
  });

  it("throws when used outside provider", () => {
    // Suppress React error boundary log
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useMalipopayContext())).toThrow(
      "useMalipopay must be used within a <MalipopayProvider>"
    );
    spy.mockRestore();
  });
});
