import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MalipopayProvider } from "../src/lib/context";
import { CheckoutButton } from "../src/components/CheckoutButton";
import { PaymentForm } from "../src/components/PaymentForm";
import { PaymentLinkEmbed } from "../src/components/PaymentLinkEmbed";

const withProvider = (ui: React.ReactNode) => (
  <MalipopayProvider apiUrl="/api/payments">{ui}</MalipopayProvider>
);

describe("CheckoutButton", () => {
  it("renders with default label based on amount", () => {
    render(
      withProvider(
        <CheckoutButton
          payment={{
            description: "Test",
            amount: 10000,
            phoneNumber: "255712345678",
          }}
        />
      )
    );
    expect(screen.getByRole("button")).toHaveTextContent("10,000");
  });

  it("renders custom children", () => {
    render(
      withProvider(
        <CheckoutButton
          payment={{
            description: "Test",
            amount: 10000,
            phoneNumber: "255712345678",
          }}
        >
          Buy now
        </CheckoutButton>
      )
    );
    expect(screen.getByText("Buy now")).toBeInTheDocument();
  });
});

describe("PaymentForm", () => {
  it("renders with prefilled amount (hidden input)", () => {
    render(withProvider(<PaymentForm amount={25000} description="Subscription" />));
    expect(screen.getByText("Phone number")).toBeInTheDocument();
    expect(screen.queryByText(/Amount/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Description/)).not.toBeInTheDocument();
  });

  it("shows all fields when no presets", () => {
    render(withProvider(<PaymentForm />));
    expect(screen.getByText(/Amount/)).toBeInTheDocument();
    expect(screen.getByText(/Phone number/)).toBeInTheDocument();
    expect(screen.getByText(/Description/)).toBeInTheDocument();
  });

  it("shows custom button label", () => {
    render(withProvider(<PaymentForm buttonLabel="Subscribe now" />));
    expect(screen.getByRole("button")).toHaveTextContent("Subscribe now");
  });
});

describe("PaymentLinkEmbed", () => {
  it("renders iframe with the provided link", () => {
    const { container } = render(
      <PaymentLinkEmbed link="https://pay.malipopay.co.tz/abc123" />
    );
    const iframe = container.querySelector("iframe");
    expect(iframe).toBeInTheDocument();
    expect(iframe?.src).toBe("https://pay.malipopay.co.tz/abc123");
  });
});
