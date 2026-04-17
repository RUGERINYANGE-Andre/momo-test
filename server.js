import express from "express";
import axios from "axios";
import cors from "cors";
import crypto from "crypto";
const app = express();

app.use(cors());
app.use(express.json());

// 🔐 YOUR REAL VALUES
const SUB_KEY = "dcedf979830e4907b196c960ac5cc857";
const ACCESS_TOKEN = "eyJ0eXAiOiJKV1QiLCJhbGciOiJSMjU2In0.eyJjbGllbnRJZCI6ImEwN2IwNjExLWYzODctNDE4Ni05NDBhLWE4NTAzY2QxNjkyMiIsImV4cGlyZXMiOiIyMDI2LTA0LTE3VDE0OjU5OjIyLjIyMjI2MjUxNyIsInNlc3Npb25JZCI6ImE2NGFiMjIyLTYzZDAtNGQyNC1iYTFhLWI3OWQ2YmVkZTY1NCJ9.fk1n6kgBdg84FrlR2RSwA-8Ym4YCdPbzjyty7QBswdwSDyHaG3RaYWsq-NGKzDxFdPJICxoDVQG2ga0J9-djHmPHP-gpTTXNBiFPOBhDfST1QAX95SOx2yYGi0uVUP9X8Xk0ihM6Lax_zfVohVV2xzs1lxsn0hRrD2oBEjSGYt55RfLH0qbWpr8kWx1McU-qYqwXi6aC7-GS92aNJ0ue0a0bh6tIaBWxcI6oK8WjWS4l0ajWKTy6S69cXrj0x-SRa-kNEDWZ3qY86nzWv9KVe9l91h9ZraaeEPRHhr7scPJ7qzf2mBJCpdBnxyLikGyPxcTxKc5oNpsPxofcXrOQZQ";

// 🌍 NGROK CALLBACK URL
const CALLBACK_URL = "https://abc123.ngrok-free.app/momo/callback";

// ----------------------
// HOME ROUTE
// ----------------------
app.get("/", (req, res) => {
  res.send("MoMo server is running 🚀");
});

// ----------------------
// PAYMENT ROUTE
// ----------------------
app.post("/pay", async (req, res) => {
  try {
    const { phone, amount } = req.body;

    const referenceId = crypto.randomUUID();

  const response = await axios.post(
  "https://sandbox.momodeveloper.mtn.com/collection/v1_0/requesttopay",
  {
    amount,
    currency: "EUR", // or RWF depending sandbox config
    externalId: referenceId,
    payer: {
      partyIdType: "MSISDN",
      partyId: phone
    },
    payerMessage: "Test Payment",
    payeeNote: "Ecommerce Test"
  },
  {
    headers: {
      Authorization: `Bearer ${ACCESS_TOKEN}`,
      "X-Reference-Id": referenceId,
      "X-Target-Environment": "sandbox",
      "X-Callback-Url": CALLBACK_URL,
      "Ocp-Apim-Subscription-Key": SUB_KEY,
      "Content-Type": "application/json"
    }
  }
);

    res.json({
      message: "Payment sent",
      referenceId,
      momoResponse: response.data,
    });

  } catch (err) {
    console.log("❌ MOMO ERROR:", err.response?.data || err.message);

    res.status(500).json({
      error: err.response?.data || err.message,
    });
  }
});

// ----------------------
// CALLBACK URL
// ----------------------
app.post("/momo/callback", (req, res) => {
  console.log("📩 Callback received:", req.body);
  res.sendStatus(200);
});

// ----------------------
// START SERVER
// ----------------------
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});