import express from "express";
import walletRoutes from "./wallet.routes.js";
import authRoutes from "./auth.routes.js";

const router = express.Router();

// Mount authentication routes
router.use("/auth", authRoutes);

// Mount wallet routes
router.use("/wallets", walletRoutes);

export default router;
