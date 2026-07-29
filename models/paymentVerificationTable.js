import database from "../database/db.js";

export async function paymentMigrationTable() {
  try {
    await database.query(`
      ALTER TABLE orders
      ADD COLUMN IF NOT EXISTS razorpay_order_id VARCHAR(100),
      ADD COLUMN IF NOT EXISTS razorpay_payment_id VARCHAR(100),
      ADD COLUMN IF NOT EXISTS razorpay_signature VARCHAR(255),
      ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20)
        DEFAULT 'pending'
        CHECK (
          payment_status IN (
            'pending',
            'paid',
            'failed',
            'refunded'
          )
        );

      CREATE INDEX IF NOT EXISTS idx_orders_razorpay_order_id
      ON orders(razorpay_order_id);
    `);

    console.log("✅ Payment migration completed.");
  } catch (error) {
    console.error("❌ Payment migration failed:", error);
  }
}