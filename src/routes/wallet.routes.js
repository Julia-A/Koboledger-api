import express from "express"
import { authenticate } from "../middleware/authMiddleware.js";
import { verifyWalletOwnership } from "../middleware/walletOwnership.js";
import {getWalletById} from "../controllers/wallet.controllers.js"
import {fundWallet} from "../controllers/wallet.controllers.js"
import {withdrawFromWallet} from "../controllers/wallet.controllers.js"
import {transferFunds} from "../controllers/wallet.controllers.js"
import { getWalletTransactions } from "../controllers/transaction.controllers.js";
const router = express.Router();

// Authenticate all wallet requests
router.use(authenticate);

// Verify wallet ownership before processing wallet operations
router.use("/:walletId", verifyWalletOwnership);

// get wallet transaction history
router.get("/:walletId/transactions", getWalletTransactions)

router.get("/:walletId", getWalletById)
router.post("/:walletId/fund", fundWallet)
router.post("/:walletId/withdraw", withdrawFromWallet)
router.post("/:walletId/transfer", transferFunds)



export default router

