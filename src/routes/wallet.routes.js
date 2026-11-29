import express from "express"
import {getWalletById} from "../controllers/wallet.controllers.js"
import {fundWallet} from "../controllers/wallet.controllers.js"
const router = express.Router();



router.get("/:walletId", getWalletById)
router.post("/:walletId/fund", fundWallet)


export default router

