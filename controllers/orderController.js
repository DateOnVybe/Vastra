import ErrorHandler from "../middlewares/errorMiddleware.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import database from "../database/db.js";
// import { generatePaymentIntent } from "../utils/generatePaymentIntent.js";
import { generateRazorpayOrder } from "../utils/generateRazorpayOrder.js";

export const placeNewOrder = catchAsyncErrors(async (req, res, next) => {
  try {
    console.log("========== NEW ORDER ==========");
    console.log("BODY:", req.body);
    console.log("USER:", req.user);

    const {
      full_name,
      state,
      city,
      country,
      address,
      pincode,
      phone,
      orderedItems,
    } = req.body;

    if (
      !full_name ||
      !state ||
      !city ||
      !country ||
      !address ||
      !pincode ||
      !phone
    ) {
      return next(
        new ErrorHandler("Please provide complete shipping details.", 400)
      );
    }

    const items = Array.isArray(orderedItems)
      ? orderedItems
      : JSON.parse(orderedItems);

    console.log("ITEMS:", items);

    if (!items || items.length === 0) {
      return next(new ErrorHandler("No items in cart.", 400));
    }

    const productIds = items.map((item) => item.product.id);

    console.log("PRODUCT IDS:", productIds);

    const { rows: products } = await database.query(
      `SELECT id, price, stock, name FROM products WHERE id = ANY($1::uuid[])`,
      [productIds]
    );

    console.log("PRODUCTS:", products);

    let total_price = 0;
    const values = [];
    const placeholders = [];

    items.forEach((item, index) => {
      const product = products.find((p) => p.id === item.product.id);

      if (!product) {
        throw new Error(`Product not found: ${item.product.id}`);
      }

      const itemTotal = product.price * item.quantity;
      total_price += itemTotal;

      values.push(
        null,
        product.id,
        item.quantity,
        product.price,
        item.product.images?.[0]?.url || "",
        product.name
      );

      const offset = index * 6;

      placeholders.push(
        `($${offset + 1},$${offset + 2},$${offset + 3},$${offset + 4},$${offset + 5},$${offset + 6})`
      );
    });

    // FIX: matches the checkout page's actual rates — 10% discount applied
    // to the subtotal first, then 5% tax on the discounted amount.
    const discount_rate = 0.10;
    const tax_rate = 0.05;

    const discount_amount = Math.round(total_price * discount_rate * 100) / 100;
    const discounted_subtotal = total_price - discount_amount;
    const tax_price = Math.round(discounted_subtotal * tax_rate * 100) / 100;
    const shipping_price = 99;

    total_price = Math.round((discounted_subtotal + tax_price + shipping_price) * 100) / 100;

    console.log("TOTAL:", total_price);

    const orderResult = await database.query(
      `INSERT INTO orders (buyer_id,total_price,tax_price,shipping_price)
       VALUES ($1,$2,$3,$4)
       RETURNING *`,
      [req.user.id, total_price, tax_price, shipping_price]
    );

    console.log("ORDER:", orderResult.rows[0]);

    const orderId = orderResult.rows[0].id;

    for (let i = 0; i < values.length; i += 6) {
      values[i] = orderId;
    }

    await database.query(
      `INSERT INTO order_items
      (order_id,product_id,quantity,price,image,title)
      VALUES ${placeholders.join(",")}`,
      values
    );

    await database.query(
      `INSERT INTO shipping_info
      (order_id,full_name,state,city,country,address,pincode,phone)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        orderId,
        full_name,
        state,
        city,
        country,
        address,
        pincode,
        phone,
      ]
    );

    console.log("Creating Razorpay Order...");

    const paymentResponse = await generateRazorpayOrder(
      orderId,
      total_price
    );

    console.log("RAZORPAY RESPONSE:", paymentResponse);

    if (!paymentResponse.success) {
      console.error(
        "RAZORPAY ORDER CREATION FAILED:",
        paymentResponse.message
      );

      return next(
        new ErrorHandler(
          paymentResponse.message || "Razorpay order creation failed.",
          500
        )
      );
    }

    // FIX: the Razorpay order id was generated but never linked back to
    // the order row, so orders and Razorpay orders had no way to be
    // reconciled later.
    await database.query(
      `UPDATE orders SET razorpay_order_id = $1 WHERE id = $2`,
      [paymentResponse.order.id, orderId]
    );

    return res.status(200).json({
      success: true,
      message: "Order created successfully.",
      razorpayOrder: paymentResponse.order,
      key: process.env.RAZORPAY_KEY_ID,
      total_price,
      orderId,
    });
  } catch (err) {
    console.error("========== ERROR ==========");
    console.error(err);
    console.error(err.stack);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

export const fetchSingleOrder = catchAsyncErrors(async (req, res, next) => {
  const { orderId } = req.params;
  const result = await database.query(
    `
    SELECT 
 o.*, 
 COALESCE(
 json_agg(
json_build_object(
'order_item_id', oi.id,
'order_id', oi.order_id,
'product_id', oi.product_id,
'quantity', oi.quantity,
'price', oi.price
 )
 ) FILTER (WHERE oi.id IS NOT NULL), '[]'
 ) AS order_items,
 json_build_object(
 'full_name', s.full_name,
 'state', s.state,
 'city', s.city,
 'country', s.country,
 'address', s.address,
 'pincode', s.pincode,
 'phone', s.phone
 ) AS shipping_info
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
LEFT JOIN shipping_info s ON o.id = s.order_id
WHERE o.id = $1
GROUP BY o.id, s.id;
`,
    [orderId]
  );

  res.status(200).json({
    success: true,
    message: "Order fetched.",
    orders: result.rows[0],
  });
});

export const fetchMyOrders = catchAsyncErrors(async (req, res, next) => {
  const result = await database.query(
    `
        SELECT o.*, COALESCE(
 json_agg(
  json_build_object(
 'order_item_id', oi.id,
 'order_id', oi.order_id,
 'product_id', oi.product_id,
 'quantity', oi.quantity,
 'price', oi.price,
 'image', oi.image,
 'title', oi.title
  ) 
 ) FILTER (WHERE oi.id IS NOT NULL), '[]'
 ) AS order_items,
json_build_object(
 'full_name', s.full_name,
 'state', s.state,
 'city', s.city,
 'country', s.country,
 'address', s.address,
 'pincode', s.pincode,
 'phone', s.phone
 ) AS shipping_info 
 FROM orders o
 LEFT JOIN order_items oi ON o.id = oi.order_id
 LEFT JOIN shipping_info s ON o.id = s.order_id
WHERE o.buyer_id = $1 AND o.paid_at IS NOT NULL
GROUP BY o.id, s.id
        `,
    [req.user.id]
  );

  res.status(200).json({
    success: true,
    message: "All your orders are fetched.",
    myOrders: result.rows,
  });
});

export const fetchAllOrders = catchAsyncErrors(async (req, res, next) => {
  const result = await database.query(`
            SELECT o.*,
 COALESCE(json_agg(
 json_build_object(
 'order_item_id', oi.id,
 'order_id', oi.order_id,
 'product_id', oi.product_id,
 'quantity', oi.quantity,
 'price', oi.price,
 'image', oi.image,
 'title', oi.title
)
) FILTER (WHERE oi.id IS NOT NULL), '[]' ) AS order_items, json_build_object(
'full_name', s.full_name,
 'state', s.state,
 'city', s.city,
 'country', s.country,
 'address', s.address,
 'pincode', s.pincode,
 'phone', s.phone 
) AS shipping_info
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
LEFT JOIN shipping_info s ON o.id = s.order_id
GROUP BY o.id, s.id
        `);

  res.status(200).json({
    success: true,
    message: "All orders fetched.",
    orders: result.rows,
  });
});

export const updateOrderStatus = catchAsyncErrors(async (req, res, next) => {
  const { status } = req.body;
  if (!status) {
    return next(new ErrorHandler("Provide a valid status for order.", 400));
  }
  const { orderId } = req.params;
  const results = await database.query(
    `
    SELECT * FROM orders WHERE id = $1
    `,
    [orderId]
  );

  if (results.rows.length === 0) {
    return next(new ErrorHandler("Invalid order ID.", 404));
  }

  const updatedOrder = await database.query(
    `
    UPDATE orders SET order_status = $1 WHERE id = $2 RETURNING *
    `,
    [status, orderId]
  );

  res.status(200).json({
    success: true,
    message: "Order status updated.",
    updatedOrder: updatedOrder.rows[0],
  });
});

// NEW: marks an order as paid. Use this for your WhatsApp-manual-verification
// flow — call it once you've confirmed the payment on WhatsApp (can be wired
// to an admin action, or auto-called by the "I have completed the payment"
// button while you're in testing mode).
export const confirmOrderPayment = catchAsyncErrors(async (req, res, next) => {
  const { orderId } = req.params;

  const results = await database.query(
    `SELECT * FROM orders WHERE id = $1`,
    [orderId]
  );

  if (results.rows.length === 0) {
    return next(new ErrorHandler("Invalid order ID.", 404));
  }

  const updatedOrder = await database.query(
    `UPDATE orders
     SET payment_status = 'paid', paid_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [orderId]
  );

  res.status(200).json({
    success: true,
    message: "Payment confirmed.",
    order: updatedOrder.rows[0],
  });
});

export const deleteOrder = catchAsyncErrors(async (req, res, next) => {
  const { orderId } = req.params;
  const results = await database.query(
    `
        DELETE FROM orders WHERE id = $1 RETURNING *
        `,
    [orderId]
  );
  if (results.rows.length === 0) {
    return next(new ErrorHandler("Invalid order ID.", 404));
  }

  res.status(200).json({
    success: true,
    message: "Order deleted.",
    order: results.rows[0],
  });
});