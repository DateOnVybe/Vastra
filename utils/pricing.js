import database from "../database/db.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const round2 = (n) => Math.round(n * 100) / 100;

// Admin stores draft/active/paused. Scheduled/ended are derived from dates.
export function getEffectiveStatus(rule, now = new Date()) {
  if (rule.status === "draft") return "draft";
  if (rule.status === "paused") return "paused";
  if (rule.end_at && now > new Date(rule.end_at)) return "ended";
  if (rule.start_at && now < new Date(rule.start_at)) return "scheduled";
  return "active";
}

// Only rules that are live right now. Never throws: if the table has a
// problem, checkout still works at list price.
export async function loadActiveRules() {
  try {
    const { rows } = await database.query(
      `SELECT * FROM discount_rules
       WHERE status = 'active'
         AND (start_at IS NULL OR start_at <= NOW())
         AND (end_at IS NULL OR end_at >= NOW())`
    );
    return rows;
  } catch (err) {
    console.error("Failed to load discount rules:", err.message);
    return [];
  }
}

export function ruleMatches(rule, product, now = new Date()) {
  const price = Number(product.price);
  if (rule.min_price != null && price < Number(rule.min_price)) return false;
  if (rule.max_price != null && price > Number(rule.max_price)) return false;

  const isNew =
    now - new Date(product.created_at) < (rule.new_within_days || 30) * DAY_MS;

  switch (rule.applies_to) {
    case "all":
      return true;
    case "category":
      return (
        (product.category || "").trim().toLowerCase() ===
        (rule.category || "").trim().toLowerCase()
      );
    case "new_arrivals":
      return isNew;
    case "older_products":
      return !isNew;
    default:
      return false;
  }
}

export function calcDiscount(rule, price) {
  let amount =
    rule.discount_type === "percent"
      ? (price * Number(rule.discount_value)) / 100
      : Number(rule.discount_value);
  if (rule.max_discount != null) amount = Math.min(amount, Number(rule.max_discount));
  return round2(Math.min(Math.max(amount, 0), price)); // never below ₹0
}

// `rules` must already be filtered to live rules (loadActiveRules does this).
export function applyBestRule(product, rules, now = new Date()) {
  const price = Number(product.price);
  let best = null;

  for (const rule of rules) {
    if (!ruleMatches(rule, product, now)) continue;
    const amount = calcDiscount(rule, price);
    if (amount <= 0) continue;
    if (
      !best ||
      rule.priority > best.rule.priority ||
      (rule.priority === best.rule.priority && amount > best.amount)
    ) {
      best = { rule, amount };
    }
  }

  if (!best) {
    return {
      original_price: price,
      final_price: price,
      discount_amount: 0,
      discount_label: null,
      sale_id: null,
      sale_name: null,
    };
  }

  return {
    original_price: price,
    final_price: round2(price - best.amount),
    discount_amount: best.amount,
    discount_label:
      best.rule.discount_type === "percent"
        ? `${Number(best.rule.discount_value)}% OFF`
        : `₹${Number(best.rule.discount_value)} OFF`,
    sale_id: best.rule.id,
    sale_name: best.rule.name,
  };
}

export function attachPricing(products, rules) {
  const now = new Date();
  return products.map((p) => ({ ...p, ...applyBestRule(p, rules, now) }));
}