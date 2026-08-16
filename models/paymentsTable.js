import database from "../database/db.js";

export async function createPaymentsTable() {
  try {
    const query = `
      CREATE TABLE IF NOT EXISTS payments (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

        -- Nullable now: a payments row is created the moment a Razorpay
        -- order is generated, but the real order (and this FK) only gets
        -- filled in once payment is verified successfully.
        order_id UUID UNIQUE,

        payment_type VARCHAR(20) NOT NULL
          CHECK (payment_type IN ('Online')),

        payment_status VARCHAR(20) NOT NULL
          CHECK (payment_status IN ('Paid', 'Pending', 'Failed')),

        razorpay_order_id VARCHAR(255) UNIQUE,

        razorpay_payment_id VARCHAR(255) UNIQUE,

        razorpay_signature VARCHAR(500),

        -- Holds shipping details + cart items + computed pricing until the
        -- payment is verified, at which point the real order is created
        -- from this data.
        pending_payload JSONB,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (order_id)
          REFERENCES orders(id)
          ON DELETE CASCADE
      );
    `;

    await database.query(query);

    console.log("✅ Payments table created successfully.");
  } catch (error) {
    console.error("❌ Failed to create payments table.", error);
    process.exit(1);
  }
}