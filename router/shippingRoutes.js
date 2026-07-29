import express from "express";
import {
  createShipment,
  addTrackingEvent,
  getOrderTracking,
  getMyShipments,
  carrierWebhook,
} from "../controllers/shippingController.js";
import { authorizedRoles, isAuthenticated } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Customer-facing
router.get("/me/all", isAuthenticated, getMyShipments);
router.get("/:orderId", isAuthenticated, getOrderTracking);

// Admin-only
router.post("/:orderId/create", isAuthenticated, authorizedRoles("Admin"), createShipment);
router.post("/:orderId/events", isAuthenticated, authorizedRoles("Admin"), addTrackingEvent);

// Carrier webhook (public endpoint, secure with a signature check before going live)
router.post("/webhook/:carrier", carrierWebhook);

export default router;