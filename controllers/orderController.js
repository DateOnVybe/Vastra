import ErrorHandler from "../middlewares/errorMiddleware.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import database from "../database/db.js";
import { generateRazorpayOrder } from "../utils/generateRazorpayOrder.js";

export const placeNewOrder = catchAsyncErrors(async (req, res, next) => {
  try {
    console.log("========== NEW ORDER (PENDING PAYMENT) ==========");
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
    // CHANGED: instead of building INSERT placeholders for order_items right
    // away, we just collect the priced line items — they get inserted for
    // real only after payment is verified.
    const pricedItems = [];

    items.forEach((item) => {
      const product = products.find((p) => p.id === item.product.id);

      if (!product) {
        throw new Error(`Product not found: ${item.product.id}`);
      }

      const itemTotal = product.price * item.quantity;
      total_price += itemTotal;

      pricedItems.push({
        product_id: product.id,
        quantity: item.quantity,
        price: product.price,
        image: item.product.images?.[0]?.url || "",
        title: product.name,
      });
    });

    const discount_rate = 0.10;
    const tax_rate = 0.05;

    const discount_amount = Math.round(total_price * discount_rate * 100) / 100;
    const discounted_subtotal = total_price - discount_amount;
    const tax_price = Math.round(discounted_subtotal * tax_rate * 100) / 100;
    const shipping_price = 99;

    const final_total =
      Math.round((discounted_subtotal + tax_price + shipping_price) * 100) / 100;

    console.log("TOTAL:", final_total);

    // CHANGED: nothing is written to orders/order_items/shipping_info here.
    // Everything needed to create the real order later is bundled into one
    // payload and handed to Razorpay's order-creation step, which stores it
    // on the payments row until verification succeeds.
    const pendingPayload = {
      buyer_id: req.user.id,
      full_name,
      state,
      city,
      country,
      address,
      pincode,
      phone,
      items: pricedItems,
      total_price: final_total,
      tax_price,
      shipping_price,
    };

    console.log("Creating Razorpay Order...");

    const paymentResponse = await generateRazorpayOrder(
      pendingPayload,
      final_total
    );

    console.log("RAZORPAY RESPONSE:", paymentResponse);

    if (!paymentResponse.success) {
      return next(new ErrorHandler("Payment failed", 500));
    }

    return res.status(200).json({
      success: true,
      message: "Razorpay order created. Complete payment to place your order.",
      razorpayOrder: paymentResponse.order,
      key: process.env.RAZORPAY_KEY_ID,
      total_price: final_total,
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

// Still useful as a manual admin override, but with Razorpay-only checkout
// now creating orders exclusively via verified payment, this should rarely
// be needed in practice.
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