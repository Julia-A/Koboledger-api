import { getWalletById as findWallet } from "../services/wallet.services.js";
import { fundWallet as fundWalletService } from "../services/wallet.services.js";
import { withdrawalFromWallet as withdrawFromWalletService } from "../services/wallet.services.js";
import { transferFunds as transferFundsService } from "../services/wallet.services.js";
// import {wallets} from "../services/wallet.services.js"
import { AppError } from "../utils/AppError.js";



export const getWalletById = async (req, res) => {
  const walletId = req.params.walletId;

  const wallet = await findWallet(walletId);

  if (!wallet) {
    throw new AppError("Wallet not found", 404)
  }

  return res.status(200).json({
    success: true,
    data: wallet,
  });
};

export const fundWallet = (req, res) => {
  const amount = req.body.amount
  const walletId = req.params.walletId

  const wallet = fundWalletService(walletId, amount, wallets)

  if(!wallet) {
    throw new AppError("Wallet not found", 404)
  }

  res.status(201).json({
    "success": true,
    "message": "Wallet funded successfully",
    "data": {
      "id": wallet.id,
      "userId": wallet.userId,
      "balance": wallet.balance,
      "currency": wallet.currency,
      "status": wallet.status
    }
  })
}


export const withdrawFromWallet = (req, res) => {
  const walletId = req.params.walletId
  const amount = req.body.amount

  const wallet = withdrawFromWalletService(walletId, amount, wallets)

  if(!wallet) {
    throw new AppError("Wallet not found", 404)
  }

  res.status(201).json({
    "success": true,
    "message": "Withdrawal successful",
    "data": {
      "id": wallet.id,
      "userId": wallet.userId,
      "balance": wallet.balance,
      "currency": wallet.currency,
      "status": wallet.status
    }
  })
}

export const transferFunds = (req, res) => {
  const {amount, recipientWalletId} = req.body ?? {}
  const senderWalletId = req.params.walletId

  const result = transferFundsService({senderWalletId, recipientWalletId, amount, "walletArray": wallets})

  res.status(200).json({
    "success": true,
    "message": "Transfer successful",
    "data": result
  })
}
