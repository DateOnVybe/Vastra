import database from "../database/db.js";

export async function shippingMigrationTable() {
  try {
    await database.query(`
      ALTER TABLE orders
      ADD COLUMN IF NOT EXISTS carrier VARCHAR(50) DEFAULT 'Ekart',
      ADD COLUMN IF NOT EXISTS tracking_number VARCHAR(100),
      ADD COLUMN IF NOT EXISTS tracking_url TEXT,
      ADD COLUMN IF NOT EXISTS shipping_status VARCHAR(30)
        DEFAULT 'pending'
        CHECK (
          shipping_status IN (
            'pending',
            'packed',
            'shipped',
            'out_for_delivery',
            'delivered',
            'cancelled',
            'returned',
            'delayed'
          )
        ),
      ADD COLUMN IF NOT EXISTS estimated_delivery DATE,
      ADD COLUMN IF NOT EXISTS shipped_at TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ;

      CREATE TABLE IF NOT EXISTS order_tracking_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        status VARCHAR(30) NOT NULL CHECK (
          status IN (
            'pending',
            'packed',
            'shipped',
            'out_for_delivery',
            'delivered',
            'cancelled',
            'returned',
            'delayed'
          )
        ),
        location VARCHAR(150),
        note TEXT,
        created_by UUID REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_tracking_events_order
      ON order_tracking_events(order_id);

      CREATE OR REPLACE VIEW order_latest_tracking AS
      SELECT DISTINCT ON (order_id)
        order_id,
        status,
        location,
        note,
        created_at
      FROM order_tracking_events
      ORDER BY order_id, created_at DESC;
    `);

    console.log("✅ Shipping migration completed.");
  } catch (error) {
    console.error("❌ Shipping migration failed:", error);
  }
}