import { AppError } from "../utils/AppError.js";
import {pool} from "../config/db.js"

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
    throw new AppError("Wallet Id is required", 400)
  }

  const result = await pool.query(
    "SELECT * FROM wallets WHERE id = $1",
    [walletId]
  )

  if(result.rows.length === 0) {
    return null
  }

  return result.rows

};

const getActiveWallet = (walletId, walletArray) => {
  const wallet = getWalletById(walletId, walletArray);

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

export const fundWallet = (walletId, amount, walletArray) => {
  //Input validation
  validateAmount(amount);

  const wallet = getActiveWallet(walletId, walletArray);

  //check if resulting wallet balance exceeds JS safe integer limit
  const total = wallet.balance + amount;

  if (total > Number.MAX_SAFE_INTEGER) {
    throw new AppError("Resulting balance exceeds JS safe Integer limit", 400);
  }

  wallet.balance = total;

  return wallet;
};

// Withdraw from wallet
export const withdrawalFromWallet = (walletId, amount, walletArray) => {
  //Input validation
  validateAmount(amount);

  const wallet = getActiveWallet(walletId, walletArray);

  //check if wallet has insufficient funds
  if (wallet.balance < amount) {
    throw new AppError("Insufficient Funds", 400);
  }

  wallet.balance -= amount;

  return wallet;
};

export const transferFunds = ({
  senderWalletId,
  recipientWalletId,
  amount,
  walletArray,
}) => {
  validateAmount(amount)

  if(!senderWalletId || !recipientWalletId) {
    throw new AppError("Id is required", 400);
  }

  const senderWallet = getActiveWallet(senderWalletId, walletArray)
  const recipientWallet = getActiveWallet(recipientWalletId, walletArray)

  // Check if the transfer is between the same account
  if(recipientWallet.id === senderWallet.id) {
    throw new AppError("Transfers between the same wallet is not allowed", 400)
  }

  // check if the currency of the 2 accounts align
  if(senderWallet.currency !== recipientWallet.currency) {
    throw new AppError("Transfers must be between wallets having the same currency", 400)
  }

  // Check if the sender has sufficient funds
  if (senderWallet.balance < amount) {
    throw new AppError("Insufficient Funds", 400);
  }


  // check if the resulting balance of the recipient is a safe integer
  const recipientResultingBalance = recipientWallet.balance + amount

  if( !Number.isSafeInteger(recipientResultingBalance)) {
    throw new AppError("Resulting balance exceeds JS safe Integer limit", 400)
  }

  //Debit the sender
  senderWallet.balance -= amount

  //Credit the recipient
  recipientWallet.balance = recipientResultingBalance

  return {
    senderWalletId,
    recipientWalletId,
    amount,
    currency: senderWallet.currency,
    senderBalance: senderWallet.balance
  }

};
