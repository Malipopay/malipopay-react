import { MalipopayProvider, CheckoutButton } from "@malipopay/react";

export function App() {
  return (
    <MalipopayProvider apiUrl="/api/payments" environment="uat">
      <CheckoutButton
        payment={{
          description: "Order #1234",
          amount: 10000,
          phoneNumber: "255712345678",
        }}
        onSuccess={(p) => console.log("Payment completed:", p.reference)}
        onFailure={(err) => console.error("Payment failed:", err.message)}
      >
        Pay TZS 10,000
      </CheckoutButton>
    </MalipopayProvider>
  );
}
