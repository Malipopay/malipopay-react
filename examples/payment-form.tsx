import { MalipopayProvider, PaymentForm, PaymentStatus } from "@malipopay/react";
import { useState } from "react";

export function App() {
  const [reference, setReference] = useState<string | null>(null);

  return (
    <MalipopayProvider apiUrl="/api/payments">
      <h1>Complete your payment</h1>

      {!reference ? (
        <PaymentForm
          amount={25000}
          description="Monthly subscription"
          onSuccess={(p) => setReference(p.reference)}
        />
      ) : (
        <PaymentStatus
          reference={reference}
          onFinal={(p) => console.log("Final status:", p.status)}
        />
      )}
    </MalipopayProvider>
  );
}
