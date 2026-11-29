import { getWalletById as findWallet } from "../services/wallet.services.js";

const wallets = [
  {
    id: "wallet-001",
    userId: "user-001",
    balance: 500000,
    currency: "NGN",
    status: "active",
  },
  {
    id: "wallet-002",
    userId: "user-002",
    balance: 1000000,
    currency: "NGN",
    status: "active",
  },
  {
    id: "wallet-003",
    userId: "user-003",
    balance: 250000,
    currency: "NGN",
    status: "frozen",
  },
];

export const getWalletById = (req, res) => {
  const walletId = req.params.walletId;

  const wallet = findWallet(walletId, wallets);

  if (!wallet) {
    return res.status(404).json({
      success: false,
      message: "Wallet not found",
    });
  }

  return res.status(200).json({
    success: true,
    data: wallet,
  });
};
