import express from "express";
import { verifyRazorpayPayment, markPaymentFailed } from "../controllers/paymentController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/verify", isAuthenticated, verifyRazorpayPayment);
router.post("/failed", isAuthenticated, markPaymentFailed);

export default router;