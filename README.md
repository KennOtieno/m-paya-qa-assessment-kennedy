
# M-Paya Energy – QA Automation Assessment

## Project Overview

This project demonstrates API test automation for a simulated payment workflow as part of the M-Paya Energy Mid-Level QA Engineer technical assessment.

The solution uses **Playwright with TypeScript** to test a locally simulated payment API built with **Node.js and Express**.

The tests validate payment processing, API responses, wallet balance updates, transaction history, input validation, and duplicate payment prevention.

## Technology Stack

- **Playwright:** API test automation
- **TypeScript:** Test implementation and type safety
- **Node.js:** JavaScript runtime
- **Express:** Local mock payment API
- **npm:** Dependency and test execution management

## Project Structure

```text
m-paya-qa-assessment-kennedy/
├── src/
│   └── server.js
├── tests/
│   └── payment.spec.ts
├── package.json
├── package-lock.json
├── playwright.config.ts
├── tsconfig.json
├── .gitignore
└── README.md
```

## Setup and Installation

### Prerequisites

- Node.js
- npm

### 1. Clone the repository

```bash
git clone https://github.com/KennOtieno/m-paya-qa-assessment-kennedy.git
```

### 2. Navigate to the project directory

```bash
cd m-paya-qa-assessment-kennedy
```

### 3. Install dependencies

```bash
npm install
```

## Running the Tests

Execute the automated test suite:

```bash
npm test
```

Playwright automatically starts the local mock API server, waits for its health endpoint, executes the tests, and shuts down the server after execution.

No separate manual server startup is required.

## Automated Test Coverage

| Test Scenario | Expected Behaviour |
|---|---|
| Successful payment | Payment is accepted and a successful response is returned. |
| Wallet balance validation | Wallet balance is updated correctly after payment. |
| Transaction history validation | Successful transaction is recorded accurately. |
| Invalid payment amount | Negative payment amounts are rejected without crediting the wallet. |
| Duplicate payment prevention | Duplicate payment references are rejected without additional wallet credit or transaction records. |
| Unsupported payment method | Unsupported payment methods are rejected without changing the wallet balance. |

## Test Design and Reusability

The automation implementation includes:

- Reusable payment test data.
- A reusable helper method for submitting payment requests.
- A `beforeEach` hook to reset test data before every test.
- Assertions for HTTP response status codes and response payloads.
- Verification of wallet balances and transaction history.
- Independent test execution using a reset mock environment.

## Test Execution Report

Playwright uses the HTML reporter to generate an execution report.

To open the report after running the tests:

```bash
npx playwright show-report
```

## Mock API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/test/reset` | Resets simulated test data. |
| POST | `/api/v1/payments` | Submits a payment request. |
| GET | `/api/v1/wallet/:tenant_id` | Retrieves the tenant's wallet balance. |
| GET | `/api/v1/transactions/:tenant_id` | Retrieves the tenant's transaction history. |
| GET | `/health` | Provides a health check for Playwright. |

## Scope and Limitations

The Express application is a locally simulated payment API created specifically for this assessment.

It maintains wallet balances and transaction records in memory for test execution. It does not connect to a live M-Pesa gateway, production M-Paya services, or a persistent database.

The implementation demonstrates QA automation principles and payment workflow validation in a controlled test environment.
