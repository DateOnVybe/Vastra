import express from "express";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { createWhatsAppOrder } from "../controllers/whatsappController.js";

const router = express.Router();

router.post("/create", isAuthenticated, createWhatsAppOrder);

export default router;