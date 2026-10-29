import express from "express";
import {
  getAllDiscounts,
  createDiscount,
  updateDiscount,
  changeDiscountStatus,
  deleteDiscount,
  previewDiscount,
} from "../controllers/discountController.js";
import { isAuthenticated, authorizedRoles } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Every discount route is admin-only
router.use(isAuthenticated, authorizedRoles("Admin"));

router.get("/", getAllDiscounts);
router.post("/", createDiscount);
router.post("/preview", previewDiscount);
router.put("/:id", updateDiscount);
router.patch("/:id/status", changeDiscountStatus);
router.delete("/:id", deleteDiscount);

export default router;