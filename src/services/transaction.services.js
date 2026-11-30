import { pool } from "../config/db.js";

// Retrieve transaction history for a wallet
export const getWalletTransactions = async (walletId) => {
  const result = await pool.query(
    `SELECT
        reference,
        transaction_type,
        sender_wallet_id,
        recipient_wallet_id,
        amount,
        currency,
        created_at,
        CASE
          WHEN recipient_wallet_id = $1 THEN 'credit'
          ELSE 'debit'
        END AS direction
     FROM transactions
     WHERE sender_wallet_id = $1
        OR recipient_wallet_id = $1
     ORDER BY created_at DESC, reference DESC
     LIMIT 50`,
    [walletId]
  );

  return result.rows;
};
