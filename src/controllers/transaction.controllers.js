import {
  getWalletTransactions as getWalletTransactionsService
} from "../services/transaction.services.js";

// Retrieve wallet transaction history
export const getWalletTransactions = async (req, res) => {
  const { walletId } = req.params;

  const transactions = await getWalletTransactionsService(walletId);

  return res.status(200).json({
    success: true,
    message: "Transactions retrieved successfully",
    count: transactions.length,
    data: transactions
  });
};
