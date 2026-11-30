import { AppError } from "../utils/AppError.js";
import { pool } from "../config/db.js";

// export const wallets = [
//   {
//     id: "wallet-001",
//     userId: "user-001",
//     balance: 500000,
//     currency: "NGN",
//     status: "active",
//   },
//   {
//     id: "wallet-002",
//     userId: "user-002",
//     balance: 1000000,
//     currency: "NGN",
//     status: "active",
//   },
//   {
//     id: "wallet-003",
//     userId: "user-003",
//     balance: 250000,
//     currency: "NGN",
//     status: "frozen",
//   },
// ];

const validateAmount = (amount) => {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new AppError("Amount is not a valid input", 400);
  }
};

export const getWalletById = async (walletId) => {
  // check if walletId was provided
  if (!walletId) {
    throw new AppError("Wallet Id is required", 400);
  }

  const result = await pool.query("SELECT * FROM wallets WHERE id = $1", [
    walletId,
  ]);

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0];
};

const getActiveWallet = async (walletId) => {
  const wallet = await getWalletById(walletId);

  //check if wallet does not exist
  if (!wallet) {
    throw new AppError("Wallet not found", 404);
  }

  //check if wallet status is not active
  if (wallet.status !== "active") {
    throw new AppError("Wallet is not active", 403);
  }

  return wallet;
};

export const fundWallet = async (walletId, amount) => {
  //Input validation
  validateAmount(amount);

  const result = await pool.query(
    `WITH updated_wallet AS (
      UPDATE wallets
      SET balance = balance + $1,
      updated_at = NOW()
      WHERE id = $2
      AND status = 'active'
      AND balance <= $3::bigint - $1::bigint
        RETURNING *
    ),
    recorded_transaction AS (
      INSERT INTO transactions (
        recipient_wallet_id, transaction_type, amount, currency)
        SELECT id, 'funding', $1, currency
        FROM updated_wallet
        RETURNING reference
    )
    SELECT updated_wallet.*,
           recorded_transaction.reference AS transaction_reference
    FROM updated_wallet
    CROSS JOIN recorded_transaction `,
    [amount, walletId, Number.MAX_SAFE_INTEGER],
  );

  // check if the wallet update was unsuccessful
  if (result.rowCount === 0) {
    await getActiveWallet(walletId);

    throw new AppError("Resulting balance exceeds safe integer limit", 400);
  }

  return result.rows[0];
};

// Withdraw from wallet
export const withdrawalFromWallet = async (walletId, amount) => {
  //Input validation
  validateAmount(amount);

  const result = await pool.query(
    `WITH updated_wallet AS (
        UPDATE wallets
        SET balance = balance - $1,
            updated_at = NOW()
        WHERE id = $2
          AND balance >= $1
          AND status = 'active'
        RETURNING *
     ),
     recorded_transaction AS (
        INSERT INTO transactions (
            sender_wallet_id,
            transaction_type,
            amount,
            currency
        )
        SELECT id, 'withdrawal', $1, currency
        FROM updated_wallet
        RETURNING reference
     )
     SELECT updated_wallet.*,
            recorded_transaction.reference AS transaction_reference
     FROM updated_wallet
     CROSS JOIN recorded_transaction`,
    [amount, walletId]
  );


  // check if the withdrawal was not successful
  if (result.rowCount === 0) {
    await getActiveWallet(walletId);

    throw new AppError("Insufficient funds", 400);
  }

  return result.rows[0];
};

// transfer between wallets
export const transferFunds = async ({
  senderWalletId,
  recipientWalletId,
  amount,
  walletArray,
}) => {
  validateAmount(amount);

  if (!senderWalletId || !recipientWalletId) {
    throw new AppError("Id is required", 400);
  }

  // Check if the transfer is between the same account
  if (recipientWalletId === senderWalletId) {
    throw new AppError("Transfers between the same wallet is not allowed", 400);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Retrieve and lock both sender and recipient wallet from having conflicting operations while this is running
    const result = await client.query(
      `SELECT * FROM wallets
       WHERE id IN ($1, $2)
       ORDER BY id
       FOR UPDATE
      `,
      [senderWalletId, recipientWalletId],
    );

    //check if both wallets exists
    const sender = result.rows.find((row) => row.id === senderWalletId);
    const recipient = result.rows.find((row) => row.id === recipientWalletId);

    if (!sender || !recipient) {
      throw new AppError("Sender or Receiver account not found", 404);
    }

    // check if both wallets are in the same currency
    if (sender.currency != recipient.currency) {
      throw new AppError("Currency has to be the same", 400);
    }

    // check if either of the accounts are frozen
    if (sender.status != "active" || recipient.status != "active") {
      throw new AppError("Both accounts need to be active", 403);
    }

    // check if the sender has insufficient balance
    if (BigInt(sender.balance) < BigInt(amount)) {
      throw new AppError("Insufficient funds", 400);
    }

    // check if the recipient's resulting balance is safe
    if (
      BigInt(recipient.balance) + BigInt(amount) >
      BigInt(Number.MAX_SAFE_INTEGER)
    ) {
      throw new AppError(
        "Resulting recipient balance exceeds safe integer amount",
        400,
      );
    }

    const debitResult = await client.query(
      `
       UPDATE wallets
       SET balance = balance - $1,
           updated_at = NOW()
       WHERE id = $2
             AND status = 'active'
       RETURNING balance
      `,
      [amount, senderWalletId],
    );

    // throw new Error("Simulated transfer failure");

    await client.query(
      `UPDATE wallets
       SET balance = balance + $1,
           updated_at = NOW()
       WHERE id = $2
             AND status = 'active'
       RETURNING *
      `,
      [amount, recipientWalletId],
    );

    //record a successful transfer
    const transactionResult = await client.query(
      `INSERT INTO transactions(
        sender_wallet_id,
        recipient_wallet_id,
        transaction_type,
        amount,
        currency
      )
      VALUES ($1, $2, 'transfer', $3, $4)
      RETURNING reference`,
      [senderWalletId, recipientWalletId, amount, sender.currency],
    );

    await client.query("COMMIT");

    return {
      transactionReference: transactionResult.rows[0].reference,
      senderWalletId,
      recipientWalletId,
      amount,
      currency: sender.currency,
      senderBalance: debitResult.rows[0].balance
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};
