# KoboLedger API

KoboLedger is a digital wallet REST API built with Node.js, Express and PostgreSQL. It allows users to register, fund their wallets, withdraw funds, transfer simulated money between wallets and retrieve their transaction history.

The project explores how financial operations can be implemented reliably using relational databases, transaction management, concurrency control and secure access controls, without relying on an ORM or external payment provider.

## Live demo

- **[Interactive API documentation (Swagger UI)](https://ledger-api-q6jm.onrender.com/api-docs)**
- [Live API](https://ledger-api-q6jm.onrender.com)
- [Health check](https://ledger-api-q6jm.onrender.com/health)
- [OpenAPI specification (JSON)](https://ledger-api-q6jm.onrender.com/api-docs.json)

The API is hosted on Render, with PostgreSQL hosted on Neon. The first request after a period of inactivity may take longer to respond because the application uses Render's free tier.

> KoboLedger is a portfolio project that uses simulated funds. It does not process real payments. Use fictional account details when testing the API.

## Features and engineering decisions

- **Authentication and authorisation:** Implemented JWT authentication, bcrypt password hashing and wallet ownership checks to prevent unauthorised access to wallet information and financial operations.
- **Automatic wallet creation:** Created user accounts and their associated wallets within a single database transaction to prevent incomplete registrations.
- **Atomic transfers:** Used PostgreSQL transactions and row-level locking to debit and credit wallets as a single operation, protecting balances against conflicting updates.
- **Consistent transaction records:** Combined balance updates and transaction recording using common table expressions (CTEs) for funding and withdrawals. Transfer records are created within the same database transaction as the balance updates.
- **Monetary precision:** Stored monetary values as integer kobo using PostgreSQL's `BIGINT` data type, avoiding floating-point arithmetic for money.
- **Transaction history:** Added unique transaction references and indexed wallet transaction history, with credit and debit classifications based on the requesting wallet.
- **Input validation and error handling:** Used parameterised SQL queries, database constraints and centralised error handling to reject invalid operations and provide consistent API responses.
- **Automated testing and documentation:** Added 13 integration test scenarios and interactive OpenAPI documentation to verify core functionality and make the API easier to explore.

## Technology stack

| Area | Technology |
| --- | --- |
| Runtime | Node.js |
| Language | JavaScript (ES modules) |
| Framework | Express.js |
| Database | PostgreSQL |
| Database driver | node-postgres (`pg`) |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| API documentation | OpenAPI 3.0, Swagger UI |
| Testing | Node.js built-in test runner |
| Hosting | Render (API), Neon (database) |

## Architecture

The application separates routing, middleware, controllers, business logic and database access to keep responsibilities clear and make the code easier to maintain.

```text
Client / Swagger UI
        |
        v
Express routes
        |
Authentication and wallet ownership middleware (where required)
        |
        v
Controllers
        |
        v
Services
        |
        v
PostgreSQL connection pool (pg)
        |
        v
PostgreSQL database
```

The database contains three core tables:

| Table | Responsibility |
| --- | --- |
| `users` | User accounts, email addresses and hashed passwords |
| `wallets` | One NGN wallet per user, including balance and account status |
| `transactions` | Funding, withdrawal and transfer records with unique references |

Database migrations are maintained as versioned SQL files. Foreign keys, unique constraints and balance checks help enforce data integrity at the database level.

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

### Testing the live API

1. Open the [Swagger documentation](https://ledger-api-q6jm.onrender.com/api-docs).
2. Register two fictional users. Each user receives a wallet automatically. Keep both wallet IDs from the registration responses.
3. Log in as the sender and copy the returned access token.
4. Click **Authorize** in Swagger UI and paste the token without the `Bearer` prefix.
5. Fund the sender's wallet using the sender's wallet ID and a positive integer amount.
6. Withdraw funds or transfer funds to the second wallet using its actual wallet ID as `recipientWalletId`.
7. Retrieve the sender's wallet balance and transaction history. Log in as the recipient and authorise with the recipient's token to inspect the receiving wallet.

All monetary inputs are expressed in kobo. For example, the following funding request adds ₦1,000 in simulated funds:

```json
{
  "amount": 100000
}
```

Wallet balances and stored transaction amounts are returned as strings to preserve integer precision.

## Running locally

### Prerequisites

- Node.js 22 or newer
- npm
- PostgreSQL with `gen_random_uuid()` available

Clone this repository using the **Code** button on GitHub and open the project directory in your terminal.

Install the dependencies:

```bash
npm ci
```

Create an empty PostgreSQL database named `koboledger`. Execute the SQL files in `migrations/` in numerical order, from `001` to `004`, using pgAdmin or another SQL client. Do not run the legacy wallet seed file, as it predates the foreign key relationship between users and wallets.

Create a `.env` file by copying `.env.example`. Set `PORT` to `3000`, `DB_HOST` to `localhost`, `DB_PORT` to `5432`, `DB_NAME` to `koboledger` and `JWT_EXPIRES_IN` to `1h`. Set `DB_USER` and `DB_PASSWORD` to the credentials of your local PostgreSQL instance. Leave `DATABASE_URL` empty when using the local database.

Generate a random JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `JWT_SECRET` in `.env`. Do not commit database credentials or JWT secrets to version control.

Start the application:

```bash
npm run dev
```

Local documentation is available at [http://localhost:3000/api-docs](http://localhost:3000/api-docs).

To run without the development file watcher:

```bash
npm start
```

The application also supports hosted PostgreSQL through `DATABASE_URL`. When a connection string is supplied, it takes precedence over the individual local database settings.

## Automated testing

The integration suite sends real HTTP requests to the running API and checks responses, authorisation, wallet balances and transaction records.

With the application running locally against a disposable development or test database, open a second terminal and execute:

```bash
npm test
```

The tests cover unauthenticated requests, wallet ownership, successful funding and withdrawals, invalid amounts, insufficient funds, successful transfers, recipient balances, self-transfer prevention, financial integrity and transaction history for both parties.

Latest local test result:

```text
Integration scenarios: 13 passed
Total tests reported:  14 (including the parent suite)
Failures:              0
```

Each test run creates two users and their associated wallet and transaction records. The suite does not currently remove those records automatically. Do not run it against a production database.

## Scope and limitations

KoboLedger is a single-currency wallet simulation, not a production banking system or a full double-entry accounting ledger. Funding and withdrawals do not connect to external payment providers. Transaction history is limited to the latest 50 records per wallet.

Payment verification, idempotency keys, reconciliation, production-grade abuse prevention, automated concurrency testing and forced mid-transaction rollback testing remain outside the current implementation or test coverage.
