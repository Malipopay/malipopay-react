# @malipopay/react

Official React SDK for [Malipopay](https://malipopay.co.tz). Ready-to-use checkout components, payment widgets, and hooks for accepting payments in Tanzania via Mobile Money (M-Pesa, Airtel Money, Mixx/YAS, Halopesa, T-Pesa), Bank Transfer, USSD, and Card.

## Installation

```bash
npm install @malipopay/react
# or
yarn add @malipopay/react
```

## Architecture: Backend-First

The React SDK does **not** take your API key directly — that would expose it in the browser. Instead, your backend creates payments using the [server-side SDK](https://www.npmjs.com/package/malipopay) and the React SDK calls your backend.

```
 ┌─────────┐  1. user clicks pay   ┌─────────┐  3. collect()  ┌───────────┐
 │ React   │ ────────────────────► │ Your    │ ─────────────► │ Malipopay │
 │ SDK     │ ◄──────────────────── │ Backend │ ◄───────────── │ API       │
 └─────────┘  4. open payment link └─────────┘  2. reference  └───────────┘
```

## Quick Start

### 1. Backend endpoint (Node.js example)

```typescript
import express from "express";
import { Malipopay } from "malipopay";

const app = express();
app.use(express.json());
const client = new Malipopay(process.env.MALIPOPAY_API_KEY!);

app.post("/api/payments", async (req, res) => {
  const payment = await client.payments.collect(req.body);
  res.json(payment);
});

app.get("/api/payments/:ref/status", async (req, res) => {
  const result = await client.payments.verify(req.params.ref);
  res.json(result);
});
```

### 2. Wrap your app with `MalipopayProvider`

```tsx
import { MalipopayProvider } from "@malipopay/react";

function App() {
  return (
    <MalipopayProvider apiUrl="/api/payments">
      <Checkout />
    </MalipopayProvider>
  );
}
```

### 3. Add a `CheckoutButton`

```tsx
import { CheckoutButton } from "@malipopay/react";

function Checkout() {
  return (
    <CheckoutButton
      payment={{
        description: "Order #1234",
        amount: 10000,
        phoneNumber: "255712345678",
      }}
      onSuccess={(p) => console.log("Paid:", p.reference)}
      onFailure={(err) => console.error(err)}
    >
      Pay TZS 10,000
    </CheckoutButton>
  );
}
```

## Components

### `<CheckoutButton>`

Single-click payment button. Creates a payment, opens the checkout, and polls for completion.

```tsx
<CheckoutButton
  payment={{ description: "...", amount: 10000, phoneNumber: "255712345678" }}
  mode="popup"                      // "popup" | "newtab" | "redirect"
  onSuccess={(payment) => {}}
  onFailure={(error) => {}}
  onCancel={() => {}}
>
  Pay now
</CheckoutButton>
```

### `<PaymentForm>`

Inline form with amount, phone, and description inputs.

```tsx
<PaymentForm
  amount={10000}                    // Optional: prefill & lock amount
  description="Monthly subscription" // Optional: prefill & lock description
  buttonLabel="Subscribe"
  onSuccess={(p) => console.log(p)}
/>
```

### `<PaymentLinkEmbed>`

Embed a payment link as an iframe.

```tsx
<PaymentLinkEmbed link={payment.link} height={700} />
```

### `<PaymentStatus>`

Live status with polling (pending → completed/failed).

```tsx
<PaymentStatus
  reference={payment.reference}
  onFinal={(p) => console.log("Done:", p.status)}
/>
```

## Hooks

### `usePayment()`

Create a payment programmatically.

```tsx
const { createPayment, payment, loading, error } = usePayment();

const handleClick = async () => {
  const result = await createPayment({
    description: "Order #1234",
    amount: 10000,
    phoneNumber: "255712345678",
  });
  window.location.href = result.link!;
};
```

### `usePaymentStatus()`

Poll a payment's status until a terminal state.

```tsx
const { status, payment, polling } = usePaymentStatus({
  reference: "PAY-abc123",
  interval: 3000,
  onFinal: (p) => console.log("Done:", p.status),
});
```

### `useCheckout()`

Combines `usePayment` + `usePaymentStatus`. Opens a checkout window and polls.

```tsx
const { checkout, payment, loading } = useCheckout();

await checkout(
  { description: "Order", amount: 10000, phoneNumber: "255712345678" },
  { mode: "popup", onSuccess: (p) => console.log(p) }
);
```

## Environments

```tsx
<MalipopayProvider environment="uat">     // for testing
<MalipopayProvider environment="production"> // default
```

## Error Handling

```tsx
import { MalipopayError } from "@malipopay/react";

try {
  await createPayment(...);
} catch (err) {
  if (err instanceof MalipopayError) {
    console.log("Status:", err.statusCode, "Code:", err.code);
  }
}
```

## Requirements

- React 17+
- A backend that uses the [server-side Malipopay SDK](https://www.npmjs.com/package/malipopay)
- Malipopay API key ([get one here](https://app.malipopay.co.tz))

## License

MIT

---

## See Also

| SDK | Install |
|-----|---------|
| [Node.js](https://github.com/Malipopay/malipopay-node) | `npm install malipopay` |
| [Python](https://github.com/Malipopay/malipopay-python) | `pip install malipopay` |
| [PHP](https://github.com/Malipopay/malipopay-php) | `composer require malipopay/malipopay-php` |
| [Java](https://github.com/Malipopay/malipopay-java) | Maven / Gradle |
| [.NET](https://github.com/Malipopay/malipopay-dotnet) | `dotnet add package Malipopay` |
| [Ruby](https://github.com/Malipopay/malipopay-ruby) | `gem install malipopay` |
| [Flutter/Dart](https://github.com/Malipopay/malipopay-flutter) | `flutter pub add malipopay` |
| [React](https://github.com/Malipopay/malipopay-react) | `npm install @malipopay/react` |

[API Reference](https://developers.malipopay.co.tz) | [OpenAPI Spec](https://github.com/Malipopay/malipopay-openapi)
