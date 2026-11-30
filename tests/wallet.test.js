import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const BASE_URL = "http://localhost:3000/api/v1";

// Reusable function for making API requests
const request = async (path, method = "GET", body, token) => {
  const headers = {
    "Content-Type": "application/json",
  };

  // Attach access token if provided
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Send request to the API
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  // Read and parse response body once
  const responseBody = await response.json();

  // Log unexpected server errors for debugging
  if (response.status >= 500) {
    console.error("API request failed:", {
      method,
      path,
      status: response.status,
      response: responseBody,
    });
  }

  // Return status code and parsed response
  return {
    status: response.status,
    body: responseBody,
  };
};


// Register and log in a test user
const createTestUser = async () => {
  const email = `test-${randomUUID()}@example.com`;
  const password = "TestPassword123!";

  const registration = await request("/auth/register", "POST", {
    name: "Test User",
    email,
    password,
  });

  assert.equal(registration.status, 201);

  const login = await request("/auth/login", "POST", {
    email,
    password,
  });

  assert.equal(login.status, 200);

  return {
    token: login.body.data.accessToken,
    walletId: login.body.data.user.walletId,
  };
};

// Test wallet operations
test("KoboLedger wallet operations", async (t) => {
  const sender = await createTestUser();
  const recipient = await createTestUser();

  // Test access without authentication
  await t.test("Reject unauthenticated requests", async () => {
    const result = await request(`/wallets/${sender.walletId}`);

    assert.equal(result.status, 401);
  });

  // Test wallet ownership
  await t.test("Prevent access to another user's wallet", async () => {
    const result = await request(
      `/wallets/${recipient.walletId}`,
      "GET",
      undefined,
      sender.token
    );

    assert.equal(result.status, 404);
  });

  // Test wallet funding
  await t.test("Fund wallet successfully", async () => {
    const result = await request(
      `/wallets/${sender.walletId}/fund`,
      "POST",
      { amount: 500000 },
      sender.token
    );

    assert.equal(result.status, 200);
    assert.equal(result.body.data.balance, "500000");
    assert.ok(result.body.data.transaction_reference);
  });

  // Test invalid amount
  await t.test("Reject negative funding amount", async () => {
    const result = await request(
      `/wallets/${sender.walletId}/fund`,
      "POST",
      { amount: -1000 },
      sender.token
    );

    assert.equal(result.status, 400);
  });

  // Test wallet withdrawal
  await t.test("Withdraw funds successfully", async () => {
    const result = await request(
      `/wallets/${sender.walletId}/withdraw`,
      "POST",
      { amount: 100000 },
      sender.token
    );

    assert.equal(result.status, 200);
    assert.equal(result.body.data.balance, "400000");
    assert.ok(result.body.data.transaction_reference);
  });

  // Test insufficient funds
  await t.test("Prevent withdrawal exceeding balance", async () => {
    const result = await request(
      `/wallets/${sender.walletId}/withdraw`,
      "POST",
      { amount: 900000 },
      sender.token
    );

    assert.equal(result.status, 400);
  });

  // Test successful transfer
  await t.test("Transfer funds successfully", async () => {
    const result = await request(
      `/wallets/${sender.walletId}/transfer`,
      "POST",
      {
        recipientWalletId: recipient.walletId,
        amount: 150000,
      },
      sender.token
    );

    assert.equal(result.status, 200);
    assert.equal(result.body.data.senderBalance, "250000");
    assert.ok(result.body.data.transactionReference);
  });

  // Verify recipient received the transferred amount
  await t.test("Verify recipient balance", async () => {
    const result = await request(
      `/wallets/${recipient.walletId}`,
      "GET",
      undefined,
      recipient.token
    );

    assert.equal(result.status, 200);
    assert.equal(result.body.data.balance, "150000");
  });

  // Test self-transfer
  await t.test("Reject transfers to the same wallet", async () => {
    const result = await request(
      `/wallets/${sender.walletId}/transfer`,
      "POST",
      {
        recipientWalletId: sender.walletId,
        amount: 1000,
      },
      sender.token
    );

    assert.equal(result.status, 400);
  });

  // Test unsuccessful transfer
  await t.test("Reject transfers with insufficient funds", async () => {
    const result = await request(
      `/wallets/${sender.walletId}/transfer`,
      "POST",
      {
        recipientWalletId: recipient.walletId,
        amount: 900000,
      },
      sender.token
    );

    assert.equal(result.status, 400);
  });

  // Verify balances remain unchanged after failed operations
  await t.test("Verify financial integrity", async () => {
    const senderWallet = await request(
      `/wallets/${sender.walletId}`,
      "GET",
      undefined,
      sender.token
    );

    const recipientWallet = await request(
      `/wallets/${recipient.walletId}`,
      "GET",
      undefined,
      recipient.token
    );

    assert.equal(senderWallet.status, 200);
    assert.equal(recipientWallet.status, 200);

    assert.equal(senderWallet.body.data.balance, "250000");
    assert.equal(recipientWallet.body.data.balance, "150000");

    const totalBalance =
      BigInt(senderWallet.body.data.balance) +
      BigInt(recipientWallet.body.data.balance);

    assert.equal(totalBalance, 400000n);
  });

  // Test transaction history
  await t.test("Verify sender transaction history", async () => {
    const result = await request(
      `/wallets/${sender.walletId}/transactions`,
      "GET",
      undefined,
      sender.token
    );

    assert.equal(result.status, 200);
    assert.equal(result.body.count, 3);

    const transfer = result.body.data.find(
      (transaction) => transaction.transaction_type === "transfer"
    );

    assert.ok(transfer);
    assert.equal(transfer.direction, "debit");
  });

  // Test recipient transaction history
  await t.test("Verify recipient transaction history", async () => {
    const result = await request(
      `/wallets/${recipient.walletId}/transactions`,
      "GET",
      undefined,
      recipient.token
    );

    assert.equal(result.status, 200);
    assert.equal(result.body.count, 1);
    assert.equal(result.body.data[0].direction, "credit");
  });
});
