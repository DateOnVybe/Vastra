import ErrorHandler from "../middlewares/errorMiddleware.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import database from "../database/db.js";
import { getEffectiveStatus, ruleMatches, calcDiscount } from "../utils/pricing.js";

const COLUMNS = [
  "name", "description", "applies_to", "category", "new_within_days",
  "discount_type", "discount_value", "min_price", "max_price", "max_discount",
  "priority", "status", "start_at", "end_at",
];

const toNum = (v) => (v === "" || v === null || v === undefined ? null : Number(v));
const withStatus = (r) => ({ ...r, effective_status: getEffectiveStatus(r) });

function parseRule(body) {
  const rule = {
    name: String(body.name || "").trim(),
    description: body.description ? String(body.description).trim() : null,
    applies_to: body.applies_to || "all",
    category: body.category ? String(body.category).trim() : null,
    new_within_days: toNum(body.new_within_days) ?? 30,
    discount_type: body.discount_type,
    discount_value: toNum(body.discount_value),
    min_price: toNum(body.min_price),
    max_price: toNum(body.max_price),
    max_discount: toNum(body.max_discount),
    priority: toNum(body.priority) ?? 0,
    status: body.status || "draft",
    start_at: body.start_at ? new Date(body.start_at) : null,
    end_at: body.end_at ? new Date(body.end_at) : null,
  };

  let error = null;
  if (!rule.name) error = "Sale name is required.";
  else if (!["percent", "flat"].includes(rule.discount_type)) error = "Choose a discount type.";
  else if (!(rule.discount_value > 0)) error = "Discount value must be greater than 0.";
  else if (rule.discount_type === "percent" && rule.discount_value > 100) error = "Percentage cannot exceed 100.";
  else if (!["all", "category", "new_arrivals", "older_products"].includes(rule.applies_to)) error = "Invalid 'applies to' value.";
  else if (rule.applies_to === "category" && !rule.category) error = "Enter the category this sale applies to.";
  else if (rule.min_price != null && rule.max_price != null && rule.min_price > rule.max_price) error = "Minimum price cannot be more than maximum price.";
  else if ((rule.start_at && isNaN(rule.start_at)) || (rule.end_at && isNaN(rule.end_at))) error = "Invalid date.";
  else if (rule.start_at && rule.end_at && rule.end_at <= rule.start_at) error = "End date must be after start date.";
  else if (!["draft", "active", "paused"].includes(rule.status)) error = "Invalid status.";

  return { rule, error };
}

export const getAllDiscounts = catchAsyncErrors(async (req, res) => {
  const { rows } = await database.query(
    `SELECT * FROM discount_rules ORDER BY created_at DESC`
  );
  res.status(200).json({ success: true, discounts: rows.map(withStatus) });
});

export const createDiscount = catchAsyncErrors(async (req, res, next) => {
  const { rule, error } = parseRule(req.body);
  if (error) return next(new ErrorHandler(error, 400));

  const placeholders = COLUMNS.map((_, i) => `$${i + 1}`).join(",");
  const { rows } = await database.query(
    `INSERT INTO discount_rules (${COLUMNS.join(",")}) VALUES (${placeholders}) RETURNING *`,
    COLUMNS.map((c) => rule[c])
  );
  res.status(201).json({ success: true, message: "Sale created.", discount: withStatus(rows[0]) });
});

export const updateDiscount = catchAsyncErrors(async (req, res, next) => {
  const { rule, error } = parseRule(req.body);
  if (error) return next(new ErrorHandler(error, 400));

  const setClause = COLUMNS.map((c, i) => `${c} = $${i + 1}`).join(", ");
  const { rows } = await database.query(
    `UPDATE discount_rules SET ${setClause}, updated_at = NOW()
     WHERE id = $${COLUMNS.length + 1} RETURNING *`,
    [...COLUMNS.map((c) => rule[c]), req.params.id]
  );
  if (rows.length === 0) return next(new ErrorHandler("Sale not found.", 404));
  res.status(200).json({ success: true, message: "Sale updated.", discount: withStatus(rows[0]) });
});

export const changeDiscountStatus = catchAsyncErrors(async (req, res, next) => {
  const { status } = req.body;
  if (!["draft", "active", "paused"].includes(status)) {
    return next(new ErrorHandler("Invalid status.", 400));
  }
  const { rows } = await database.query(
    `UPDATE discount_rules SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [status, req.params.id]
  );
  if (rows.length === 0) return next(new ErrorHandler("Sale not found.", 404));
  res.status(200).json({ success: true, message: `Sale ${status}.`, discount: withStatus(rows[0]) });
});

export const deleteDiscount = catchAsyncErrors(async (req, res, next) => {
  const { rows } = await database.query(
    `DELETE FROM discount_rules WHERE id = $1 RETURNING id`,
    [req.params.id]
  );
  if (rows.length === 0) return next(new ErrorHandler("Sale not found.", 404));
  res.status(200).json({ success: true, message: "Sale deleted." });
});

// Live preview for the form: which products would this rule hit?
export const previewDiscount = catchAsyncErrors(async (req, res) => {
  const { rule, error } = parseRule({ ...req.body, name: req.body.name || "preview" });
  if (error) return res.status(200).json({ success: true, valid: false, message: error });

  const { rows: products } = await database.query(
    `SELECT id, name, price, category, created_at FROM products`
  );
  const now = new Date();
  const matched = products.filter((p) => ruleMatches(rule, p, now));
  const samples = matched.slice(0, 5).map((p) => {
    const price = Number(p.price);
    return {
      name: p.name,
      original_price: price,
      final_price: Math.round((price - calcDiscount(rule, price)) * 100) / 100,
    };
  });

  res.status(200).json({ success: true, valid: true, matched: matched.length, total: products.length, samples });
});