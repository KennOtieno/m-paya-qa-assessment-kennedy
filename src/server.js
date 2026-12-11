
const express = require("express");

const app = express();
app.use(express.json());


// Health check for Playwright
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});

// Simulated database
let walletBalance = 0;
let transactions = [];

const processedReferences = new Set();

// Reset test data
app.post("/api/test/reset", (req, res) => {
  walletBalance = 0;
  transactions = [];
  processedReferences.clear();

  res.status(200).json({
    message: "Test data reset successfully",
    wallet_balance: walletBalance
  });
});

// Submit payment
app.post("/api/v1/payments", (req, res) => {
  const { tenant_id, amount, payment_method, reference } = req.body;

  // Validate required fields
  if (!tenant_id || !amount || !payment_method || !reference) {
    return res.status(400).json({
      status: "FAILED",
      message: "Missing required fields"
    });
  }

  // Validate payment amount
  if (typeof amount !== "number" || amount <= 0) {
    return res.status(400).json({
      status: "FAILED",
      message: "Invalid payment amount"
    });
  }

  // Validate payment method
  if (payment_method !== "MPESA") {
    return res.status(400).json({
      status: "FAILED",
      message: "Unsupported payment method"
    });
  }

  // Prevent duplicate payments
  if (processedReferences.has(reference)) {
    return res.status(409).json({
      status: "FAILED",
      message: "Duplicate payment reference"
    });
  }

  processedReferences.add(reference);

  const transaction = {
    transaction_id: `TXN${transactions.length + 1}`,
    tenant_id,
    amount,
    payment_method,
    reference,
    status: "SUCCESS"
  };

  walletBalance += amount;
  transactions.push(transaction);

  return res.status(200).json({
    transaction_id: transaction.transaction_id,
    status: transaction.status,
    amount: transaction.amount,
    message: "Payment received successfully"
  });
});

// Get wallet balance
app.get("/api/v1/wallet/:tenant_id", (req, res) => {
  res.status(200).json({
    tenant_id: req.params.tenant_id,
    balance: walletBalance
  });
});

// Get transaction history
app.get("/api/v1/transactions/:tenant_id", (req, res) => {
  res.status(200).json({
    transactions: transactions.filter(
      transaction => transaction.tenant_id === req.params.tenant_id
    )
  });
});

// Start mock API server
app.listen(3000, () => {
  console.log("Mock payment API running at http://127.0.0.1:3000");
});
