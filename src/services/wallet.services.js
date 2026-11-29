import { AppError } from "../utils/AppError.js";


export const wallets = [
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



export const getWalletById = (walletId, walletArray) => {
  // check if walletId was provided
  if (!walletId) {
    return null;
  }

  for (const wallet of walletArray) {
    if (walletId === wallet.id) {
      return wallet;
    }
  }
  return null;
};

export const fundWallet = (walletId, amount, walletArray) => {
  //Input validation
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new AppError("Amount is not a valid input", 400);
  }

  const wallet = getWalletById(walletId, walletArray);

  //check if wallet does not exist
  if (!wallet) {
    throw new AppError("Wallet not found", 404);
  }

  //check if wallet status is frozen
  if (wallet.status === "frozen") {
    throw new AppError("Wallet is not active", 403);
  }

  //check if resulting wallet balance exceeds JS safe integer limit
  const total = wallet.balance + amount;

  if (total > Number.MAX_SAFE_INTEGER) {
    throw new AppError("Resulting balance exceeds JS safe Integer limit", 400);
  }

  wallet.balance += amount;

  return wallet;
};
