import { pool } from "../config/db.js";
import { AppError } from "../utils/AppError.js";

// Check if authenticated user owns the requested wallet
export const verifyWalletOwnership = async (req, res, next) => {
  const walletId = req.params.walletId;
  const userId = req.user.id;

  // Retrieve wallet belonging to the authenticated user
  const result = await pool.query(
    `SELECT id FROM wallets
     WHERE id = $1
       AND user_id = $2`,
    [walletId, userId]
  );

  // Check if wallet belongs to the authenticated user
  if (result.rowCount === 0) {
    throw new AppError("Wallet not found or access denied", 404);
  }

  next();
};
