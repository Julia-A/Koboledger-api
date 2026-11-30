import {
  getWalletById as findWallet,
  fundWallet as fundWalletService,
  withdrawalFromWallet as withdrawFromWalletService,
  transferFunds as transferFundsService,
} from "../services/wallet.services.js";

import { AppError } from "../utils/AppError.js";

// get wallet info
export const getWalletById = async (req, res) => {
  const walletId = req.params.walletId;

  const wallet = await findWallet(walletId);

  if (!wallet) {
    throw new AppError("Wallet not found", 404);
  }

  return res.status(200).json({
    success: true,
    message: "Wallet retrieved successfully",
    data: wallet,
  });
};

// Fund a wallet
export const fundWallet = async (req, res) => {
  const {amount} = req.body ?? {};
  const walletId = req.params.walletId;

  const wallet = await fundWalletService(walletId, amount);


  return res.status(200).json({
    success: true,
    message: "Wallet funded successfully",
    data: wallet
  });
};


// Withdraw from a wallet
export const withdrawFromWallet = async (req, res) => {
  const {amount} = req.body ?? {};
  const walletId = req.params.walletId;

  const wallet = await withdrawFromWalletService(walletId, amount);

  return res.status(200).json({
    success: true,
    message: "Withdrawal successful",
    data: wallet
  });
};


// transfer funds
export const transferFunds = async (req, res) => {
  const { amount, recipientWalletId } = req.body ?? {};
  const senderWalletId = req.params.walletId;

  const result = await transferFundsService({
    senderWalletId,
    recipientWalletId,
    amount,
  });

  return res.status(200).json({
    success: true,
    message: "Transfer successful",
    data: result,
  });
};
