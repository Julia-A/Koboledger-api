# KoboLedger API

A simulated digital wallet API built with Node.js, Express and PostgreSQL. Users can register, fund their wallets, withdraw funds, transfer money to other wallets and review their transaction history.

The project focuses on protecting wallet ownership, maintaining consistent balances and recording financial operations reliably, without relying on an ORM or external payment provider.

<!-- After deployment, add the live Swagger link here. -->

**API documentation:** [Swagger UI (local)](http://localhost:3000/api-docs) · **Tests:** 13 integration scenarios passing (14 tests including the parent suite).

> This is a portfolio project using simulated funds. It does not process real payments. Use fictional account details when testing.

## Features and engineering decisions

- Implemented JWT authentication and wallet ownership checks so users can access and initiate financial operations only on their own wallets. Passwords are hashed using bcrypt.
- Used PostgreSQL transactions and row-level locking to debit and credit wallets atomically, protecting balances against conflicting updates during transfers.
- Combined balance updates and transaction recording using common table expressions (CTEs) so funding and withdrawal records remain consistent with wallet balances.
- Stored monetary values as integer kobo and used `BIGINT` in PostgreSQL, avoiding floating-point arithmetic for money.
- Added unique transaction references, indexed transaction history, input validation, parameterised SQL queries and centralised error handling.
- Documented API endpoints with OpenAPI and Swagger UI so developers can register, authenticate and test the API from their browser.

## Tech stack

Node.js · Express.js · JavaScript (ES modules) · PostgreSQL · node-postgres (`pg`) · bcryptjs · JSON Web Tokens · OpenAPI / Swagger UI · Node.js test runner

## Architecture

```text
HTTP request
    ↓
Routes → Authentication and wallet ownership middleware (where required)
    ↓
Controllers → Services → PostgreSQL connection pool → Database
    ↓
HTTP response
```

The database contains three core tables:

- `users`: account details and password hashes.
- `wallets`: one NGN wallet per user, with balance and status.
- `transactions`: funding, withdrawal and transfer records with unique references.

## Getting started

**Prerequisites:** Node.js 22 or newer, npm and PostgreSQL (with `gen_random_uuid()` available).

1. Clone this repository and open the project directory.
2. Install dependencies:

   ```bash
   npm ci
   ```

3. Create an empty PostgreSQL database named `koboledger`. Run the SQL files in `migrations/` in numerical order, from `001` to `004`, using pgAdmin or another SQL client. Do not run the legacy wallet seed file; it predates the users-to-wallets foreign key.
4. Copy `.env.example` to `.env` and supply your local database credentials:

   ```dotenv
   PORT=3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=your_local_password
   DB_NAME=koboledger
   JWT_SECRET=your_generated_secret
   JWT_EXPIRES_IN=1h
   ```

   Generate a random JWT secret with:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

5. Start the application:

   ```bash
   npm run dev
   ```

   Open [Swagger UI](http://localhost:3000/api-docs) or retrieve the [OpenAPI JSON specification](http://localhost:3000/api-docs.json).

## API endpoints

| Method | Endpoint | Authentication |
| --- | --- | --- |
| GET | `/health` | Public |
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/wallets/{walletId}` | Bearer token |
| POST | `/api/v1/wallets/{walletId}/fund` | Bearer token |
| POST | `/api/v1/wallets/{walletId}/withdraw` | Bearer token |
| POST | `/api/v1/wallets/{walletId}/transfer` | Bearer token |
| GET | `/api/v1/wallets/{walletId}/transactions` | Bearer token |

To try a transfer in Swagger, register two users, log in as the sender, copy the access token into **Authorize**, fund the sender's wallet and submit the recipient's wallet ID with the transfer amount.

```json
{
  "recipientWalletId": "<recipient-wallet-uuid>",
  "amount": 50000
}
```

Amounts are supplied in kobo (`50000` represents ₦500). Balances and stored transaction amounts are returned as strings to preserve precision.

## Testing

With the application running locally against a disposable development or test database, open a second terminal and run:

```bash
npm test
```

The integration tests cover authentication, wallet ownership, funding, withdrawals, transfers, invalid amounts, insufficient funds, balance consistency and transaction history.

Latest local result: **13 scenarios passed; 14 tests reported including the parent suite, with no failures.** The suite creates two new users and associated records on every run. It does not yet include automated cleanup, simultaneous-request tests or forced mid-transaction failure tests.

## Scope and limitations

KoboLedger is an educational, single-currency wallet service. Transaction history is limited to the latest 50 records. It is not a double-entry accounting system and is not intended for production use. Payment gateway integration, idempotency keys, reconciliation, production-grade abuse prevention and automated concurrency and rollback testing are outside the current scope.
