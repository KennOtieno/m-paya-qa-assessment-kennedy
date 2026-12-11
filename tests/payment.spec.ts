
import { test, expect, APIRequestContext } from '@playwright/test';

// Reusable payment test data
const payment = {
  tenant_id: 'TEN001',
  amount: 2000,
  payment_method: 'MPESA',
  reference: 'MPESA123456',
};

// Reusable method for submitting a payment
async function submitPayment(request: APIRequestContext, payload: object) {
  return request.post('/api/v1/payments', {
    data: payload,
  });
}

// Reset test data before every test
test.beforeEach(async ({ request }) => {
  const response = await request.post('/api/test/reset');

  expect(response.status()).toBe(200);
});

// TEST 1: Successful payment
test('should process payment and update wallet and history', async ({ request }) => {
  const response = await submitPayment(request, payment);

  expect(response.status()).toBe(200);

  const paymentResponse = await response.json();

  expect(paymentResponse.transaction_id).toBeTruthy();
  expect(paymentResponse.status).toBe('SUCCESS');
  expect(paymentResponse.amount).toBe(2000);

  // Verify wallet balance
  const walletResponse = await request.get('/api/v1/wallet/TEN001');

  expect(walletResponse.status()).toBe(200);

  const wallet = await walletResponse.json();

  expect(wallet.balance).toBe(2000);

  // Verify transaction history
  const historyResponse = await request.get('/api/v1/transactions/TEN001');

  expect(historyResponse.status()).toBe(200);

  const history = await historyResponse.json();

  expect(history.transactions).toHaveLength(1);
  expect(history.transactions[0].reference).toBe('MPESA123456');
  expect(history.transactions[0].amount).toBe(2000);
  expect(history.transactions[0].status).toBe('SUCCESS');
});

// TEST 2: Failed payment with invalid amount
test('should reject payment with invalid amount', async ({ request }) => {
  const invalidPayment = {
    ...payment,
    amount: -2000,
  };

  const response = await submitPayment(request, invalidPayment);

  expect(response.status()).toBe(400);

  const errorResponse = await response.json();

  expect(errorResponse.status).toBe('FAILED');
  expect(errorResponse.message).toBe('Invalid payment amount');

  // Verify wallet is not credited
  const walletResponse = await request.get('/api/v1/wallet/TEN001');

  const wallet = await walletResponse.json();

  expect(wallet.balance).toBe(0);
});

// TEST 3: Duplicate payment prevention
test('should prevent duplicate payment processing', async ({ request }) => {
  // Submit the first payment
  const firstResponse = await submitPayment(request, payment);

  expect(firstResponse.status()).toBe(200);

  // Submit the same payment again
  const duplicateResponse = await submitPayment(request, payment);

  expect(duplicateResponse.status()).toBe(409);

  const errorResponse = await duplicateResponse.json();

  expect(errorResponse.status).toBe('FAILED');
  expect(errorResponse.message).toBe('Duplicate payment reference');

  // Verify only one wallet credit was processed
  const walletResponse = await request.get('/api/v1/wallet/TEN001');

  const wallet = await walletResponse.json();

  expect(wallet.balance).toBe(2000);

  // Verify only one transaction exists in history
  const historyResponse = await request.get('/api/v1/transactions/TEN001');

  const history = await historyResponse.json();

  expect(history.transactions).toHaveLength(1);
  expect(history.transactions[0].amount).toBe(2000);
  expect(history.transactions[0].reference).toBe('MPESA123456');
  expect(history.transactions[0].status).toBe('SUCCESS');
});

// TEST 4: Reject unsupported payment method
test('should reject unsupported payment method', async ({ request }) => {
  const invalidPayment = {
    ...payment,
    payment_method: 'CASH',
  };

  const response = await submitPayment(request, invalidPayment);

  expect(response.status()).toBe(400);

  const errorResponse = await response.json();

  expect(errorResponse.status).toBe('FAILED');
  expect(errorResponse.message).toBe('Unsupported payment method');

  // Verify wallet remains unchanged
  const walletResponse = await request.get('/api/v1/wallet/TEN001');

  const wallet = await walletResponse.json();

  expect(wallet.balance).toBe(0);
});
