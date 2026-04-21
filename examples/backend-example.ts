// Example Express backend that handles payment creation and status checks.
// The React SDK calls these endpoints — the API key never leaves the server.

import express from "express";
import { Malipopay } from "malipopay";

const app = express();
app.use(express.json());

const malipopay = new Malipopay(process.env.MALIPOPAY_API_KEY!, {
  environment: process.env.NODE_ENV === "production" ? "production" : "uat",
});

// POST /api/payments  — matches default apiUrl in MalipopayProvider
app.post("/api/payments", async (req, res) => {
  try {
    const { description, amount, phoneNumber } = req.body;
    const result = await malipopay.payments.collect({
      description,
      amount,
      phoneNumber,
    });
    res.json(result);
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
});

// GET /api/payments/:reference/status  — matches usePaymentStatus polling
app.get("/api/payments/:reference/status", async (req, res) => {
  try {
    const result = await malipopay.payments.verify(req.params.reference);
    res.json(result);
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
});

app.listen(3000, () => console.log("Listening on 3000"));
