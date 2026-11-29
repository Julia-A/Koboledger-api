import express from "express"
import walletRoutes from "./wallet.routes.js"

const router = express.Router();


// Mount wallet routes
router.use('/wallets', walletRoutes)



export default router;
