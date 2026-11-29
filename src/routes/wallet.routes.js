import express from "express"
import {getWalletById} from "../controllers/wallet.controllers.js"
const router = express.Router();



router.get("/:walletId", getWalletById)


export default router

