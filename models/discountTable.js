import database from "../database/db.js";

export async function createDiscountTable() {
  try {
    await database.query(`
      CREATE TABLE IF NOT EXISTS discount_rules (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        description TEXT,
        applies_to VARCHAR(20) NOT NULL DEFAULT 'all'
          CHECK (applies_to IN ('all','category','new_arrivals','older_products')),
        category VARCHAR(100),
        new_within_days INT DEFAULT 30,
        discount_type VARCHAR(10) NOT NULL CHECK (discount_type IN ('percent','flat')),
        discount_value NUMERIC(10,2) NOT NULL CHECK (discount_value > 0),
        min_price NUMERIC(10,2),
        max_price NUMERIC(10,2),
        max_discount NUMERIC(10,2),
        priority INT NOT NULL DEFAULT 0,
        status VARCHAR(10) NOT NULL DEFAULT 'draft'
          CHECK (status IN ('draft','active','paused')),
        start_at TIMESTAMPTZ,
        end_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ Discount rules table ready.");
  } catch (error) {
    console.error("❌ Failed To Create Discount Table.", error);
  }
}