import express from "express"
import {getWalletById} from "../controllers/wallet.controllers.js"
import {fundWallet} from "../controllers/wallet.controllers.js"
import {withdrawFromWallet} from "../controllers/wallet.controllers.js"
import {transferFunds} from "../controllers/wallet.controllers.js"
const router = express.Router();



router.get("/:walletId", getWalletById)
router.post("/:walletId/fund", fundWallet)
router.post("/:walletId/withdraw", withdrawFromWallet)
router.post("/:walletId/transfer", transferFunds)


export default router

