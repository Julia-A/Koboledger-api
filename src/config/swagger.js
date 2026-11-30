// Reusable wallet ID parameter
const walletIdParameter = {
  name: "walletId",
  in: "path",
  required: true,
  description: "Unique ID of the authenticated user's wallet",
  schema: {
    type: "string",
    format: "uuid",
  },
};

// Reusable error response
const errorResponse = (description) => ({
  description,
  content: {
    "application/json": {
      schema: {
        $ref: "#/components/schemas/Error",
      },
    },
  },
});

// Reusable protected wallet error responses
const walletErrors = {
  401: errorResponse("Invalid, expired or missing access token"),
  404: errorResponse("Wallet not found or access denied"),
  500: errorResponse("Internal server error"),
};

// Reusable financial operation error responses
const financialErrors = {
  ...walletErrors,
  400: errorResponse("Invalid input or transaction could not be completed"),
  403: errorResponse("Wallet is not active"),
};

// Reusable request body
const requestBody = (schemaName) => ({
  required: true,
  content: {
    "application/json": {
      schema: {
        $ref: `#/components/schemas/${schemaName}`,
      },
    },
  },
});

// Reusable wallet response
const walletResponse = (description) => ({
  description,
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          success: {
            type: "boolean",
            example: true,
          },
          message: {
            type: "string",
          },
          data: {
            $ref: "#/components/schemas/Wallet",
          },
        },
      },
    },
  },
});

export const swaggerDocument = {
  openapi: "3.0.3",

  info: {
    title: "KoboLedger API",
    version: "1.0.0",
    description: `
KoboLedger is a simulated fintech wallet API built with Node.js,
Express and PostgreSQL.

It supports secure user authentication, wallet management,
funding, withdrawals, atomic transfers and transaction history.

Financial operations use database transactions, row-level locking
and parameterised SQL queries to maintain data integrity.

All monetary amounts are represented in kobo.
100 kobo equals 1 Nigerian Naira.

Funding and withdrawals are simulated and do not involve real money.
    `,
  },

  // Use the current API server
  servers: [
    {
      url: "/",
      description: "KoboLedger API Server",
    },
  ],

  // Group related endpoints
  tags: [
    {
      name: "Health",
      description: "API availability",
    },
    {
      name: "Authentication",
      description: "User registration and login",
    },
    {
      name: "Wallets",
      description: "Wallet management and financial operations",
    },
    {
      name: "Transactions",
      description: "Wallet transaction history",
    },
  ],

  // Require authentication by default
  security: [
    {
      bearerAuth: [],
    },
  ],

  // Reusable API components
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },

    schemas: {
      // User registration request
      Register: {
        type: "object",
        required: ["name", "email", "password"],
        properties: {
          name: {
            type: "string",
            maxLength: 100,
            example: "Sarah Johnson",
          },
          email: {
            type: "string",
            format: "email",
            example: "sarah@example.com",
          },
          password: {
            type: "string",
            format: "password",
            minLength: 8,
            example: "SarahTest123!",
          },
        },
      },

      // User login request
      Login: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: {
            type: "string",
            format: "email",
            example: "sarah@example.com",
          },
          password: {
            type: "string",
            format: "password",
            example: "SarahTest123!",
          },
        },
      },

      // Funding and withdrawal request
      Amount: {
        type: "object",
        required: ["amount"],
        properties: {
          amount: {
            type: "integer",
            format: "int64",
            minimum: 1,
            maximum: Number.MAX_SAFE_INTEGER,
            description: "Amount in kobo",
            example: 100000,
          },
        },
      },

      // Transfer request
      Transfer: {
        type: "object",
        required: ["recipientWalletId", "amount"],
        properties: {
          recipientWalletId: {
            type: "string",
            format: "uuid",
            description: "Wallet receiving the funds",
          },
          amount: {
            type: "integer",
            format: "int64",
            minimum: 1,
            maximum: Number.MAX_SAFE_INTEGER,
            description: "Amount in kobo",
            example: 50000,
          },
        },
      },

      // Wallet response
      Wallet: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
          },
          user_id: {
            type: "string",
            format: "uuid",
          },
          balance: {
            type: "string",
            description: "Wallet balance in kobo",
            example: "500000",
          },
          currency: {
            type: "string",
            example: "NGN",
          },
          status: {
            type: "string",
            enum: ["active", "frozen"],
            example: "active",
          },
          created_at: {
            type: "string",
            format: "date-time",
          },
          updated_at: {
            type: "string",
            format: "date-time",
          },
          transaction_reference: {
            type: "string",
            format: "uuid",
            description: "Reference returned after funding or withdrawal",
          },
        },
      },

      // Transaction response
      Transaction: {
        type: "object",
        properties: {
          reference: {
            type: "string",
            format: "uuid",
          },
          sender_wallet_id: {
            type: "string",
            format: "uuid",
            nullable: true,
          },
          recipient_wallet_id: {
            type: "string",
            format: "uuid",
            nullable: true,
          },
          transaction_type: {
            type: "string",
            enum: ["funding", "withdrawal", "transfer"],
          },
          amount: {
            type: "string",
            example: "100000",
          },
          currency: {
            type: "string",
            example: "NGN",
          },
          direction: {
            type: "string",
            enum: ["credit", "debit"],
          },
          created_at: {
            type: "string",
            format: "date-time",
          },
        },
      },

      // Standard error response
      Error: {
        type: "object",
        properties: {
          success: {
            type: "boolean",
            example: false,
          },
          message: {
            type: "string",
            example: "Insufficient funds",
          },
        },
      },
    },
  },

  paths: {
    // Health check endpoint
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Check API health",
        security: [],
        responses: {
          200: {
            description: "API is operational",
          },
        },
      },
    },

    // User registration endpoint
    "/api/v1/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Register a new user",
        description:
          "Creates a user account and automatically creates an NGN wallet.",
        security: [],
        requestBody: requestBody("Register"),

        responses: {
          201: {
            description: "User and wallet created successfully",
          },
          400: errorResponse("Invalid registration details"),
          409: errorResponse("Email address already registered"),
          500: errorResponse("Internal server error"),
        },
      },
    },

    // User login endpoint
    "/api/v1/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Log into an existing account",
        description:
          "Returns a JWT access token and the user's wallet ID.",
        security: [],
        requestBody: requestBody("Login"),

        responses: {
          200: {
            description: "Login successful",
            content: {
              "application/json": {
                example: {
                  success: true,
                  message: "Login successful",
                  data: {
                    accessToken: "your.jwt.token",
                    user: {
                      id: "user-uuid",
                      name: "Sarah Johnson",
                      email: "sarah@example.com",
                      walletId: "wallet-uuid",
                    },
                  },
                },
              },
            },
          },
          400: errorResponse("Invalid input"),
          401: errorResponse("Invalid email or password"),
          500: errorResponse("Internal server error"),
        },
      },
    },

    // Retrieve wallet endpoint
    "/api/v1/wallets/{walletId}": {
      get: {
        tags: ["Wallets"],
        summary: "Retrieve wallet details",
        description:
          "Returns wallet information belonging to the authenticated user.",
        parameters: [walletIdParameter],

        responses: {
          200: walletResponse("Wallet retrieved successfully"),
          ...walletErrors,
        },
      },
    },

    // Fund wallet endpoint
    "/api/v1/wallets/{walletId}/fund": {
      post: {
        tags: ["Wallets"],
        summary: "Fund a wallet",
        description:
          "Simulates adding funds to the authenticated user's wallet.",
        parameters: [walletIdParameter],
        requestBody: requestBody("Amount"),

        responses: {
          200: walletResponse("Wallet funded successfully"),
          ...financialErrors,
        },
      },
    },

    // Withdraw from wallet endpoint
    "/api/v1/wallets/{walletId}/withdraw": {
      post: {
        tags: ["Wallets"],
        summary: "Withdraw funds",
        description:
          "Simulates withdrawing funds from the authenticated user's wallet.",
        parameters: [walletIdParameter],
        requestBody: requestBody("Amount"),

        responses: {
          200: walletResponse("Withdrawal successful"),
          ...financialErrors,
        },
      },
    },

    // Transfer between wallets endpoint
    "/api/v1/wallets/{walletId}/transfer": {
      post: {
        tags: ["Wallets"],
        summary: "Transfer funds to another wallet",
        description:
          "Transfers funds atomically using PostgreSQL transactions and row-level locking.",
        parameters: [walletIdParameter],
        requestBody: requestBody("Transfer"),

        responses: {
          200: {
            description: "Transfer successful",
            content: {
              "application/json": {
                example: {
                  success: true,
                  message: "Transfer successful",
                  data: {
                    transactionReference: "transaction-uuid",
                    senderWalletId: "sender-wallet-uuid",
                    recipientWalletId: "recipient-wallet-uuid",
                    amount: 50000,
                    currency: "NGN",
                    senderBalance: "450000",
                  },
                },
              },
            },
          },
          ...financialErrors,
        },
      },
    },

    // Retrieve wallet transaction history
    "/api/v1/wallets/{walletId}/transactions": {
      get: {
        tags: ["Transactions"],
        summary: "Retrieve wallet transaction history",
        description:
          "Returns the latest 50 transactions associated with the authenticated user's wallet.",
        parameters: [walletIdParameter],

        responses: {
          200: {
            description: "Transactions retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: {
                      type: "boolean",
                      example: true,
                    },
                    message: {
                      type: "string",
                      example: "Transactions retrieved successfully",
                    },
                    count: {
                      type: "integer",
                      example: 1,
                    },
                    data: {
                      type: "array",
                      items: {
                        $ref: "#/components/schemas/Transaction",
                      },
                    },
                  },
                },
              },
            },
          },
          ...walletErrors,
        },
      },
    },
  },
};
