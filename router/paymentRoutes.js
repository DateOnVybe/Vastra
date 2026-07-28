import express from "express";
import { verifyRazorpayPayment } from "../controllers/paymentController.js";

const router = express.Router();

router.post("/verify", verifyRazorpayPayment);

export default router;