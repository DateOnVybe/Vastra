import express from "express";
import { config } from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";
import { createTables } from "./utils/createTables.js";
import { errorMiddleware } from "./middlewares/errorMiddleware.js";
import authRouter from "./router/authRoutes.js";
import productRouter from "./router/productRoutes.js";
import adminRouter from "./router/adminRoutes.js";
import orderRouter from "./router/orderRoutes.js";
import Stripe from "stripe";
import database from "./database/db.js";
import passport from "./config/passport.js";
import shippingRouter from "./router/shippingRoutes.js";
import paymentRouter from "./router/paymentRoutes.js";
import whatsappRouter from "./router/whatsappRouter.js";
import sitemapRouter from "./router/sitemapRoutes.js";
import discountRouter from "./router/discountRoutes.js";
console.log("GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID);
console.log("GOOGLE_CLIENT_SECRET:", process.env.GOOGLE_CLIENT_SECRET);
console.log("GOOGLE_CALLBACK_URL:", process.env.GOOGLE_CALLBACK_URL);
config();

const app = express();

config({ path: "./config/config.env" });

// app.use(
//   cors({
//     origin: [process.env.FRONTEND_URL, process.env.DASHBOARD_URL],
//     methods: ["GET", "POST", "PUT", "DELETE"],
//     credentials: true,
//   })
// );
app.use(passport.initialize());
app.use(
  cors({
    origin: [ "http://localhost:5174", "https://vastramaya.co.in", "https://www.vastramaya.co.in","https://vastra77ashwini.vastramaya.co.in"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// app.post(
//   "/api/v1/payment/webhook",
//   express.raw({ type: "application/json" }),
//   async (req, res) => {
//     const sig = req.headers["stripe-signature"];
//     let event;
//     try {
//       event = Stripe.webhooks.constructEvent(
//         req.body,
//         sig,
//         process.env.STRIPE_WEBHOOK_SECRET
//       );
//     } catch (error) {
//       return res.status(400).send(`Webhook Error: ${error.message || error}`);
//     }

// Handling the Event

//     if (event.type === "payment_intent.succeeded") {
//       const paymentIntent_client_secret = event.data.object.client_secret;
//       try {
//         // FINDING AND UPDATED PAYMENT
//         const updatedPaymentStatus = "Paid";
//         const paymentTableUpdateResult = await database.query(
//           `UPDATE payments SET payment_status = $1 WHERE payment_intent_id = $2 RETURNING *`,
//           [updatedPaymentStatus, paymentIntent_client_secret]
//         );
//         await database.query(
//           `UPDATE orders SET paid_at = NOW() WHERE id = $1 RETURNING *`,
//           [paymentTableUpdateResult.rows[0].order_id]
//         );

//         // Reduce Stock For Each Product
//         const orderId = paymentTableUpdateResult.rows[0].order_id;

//         const { rows: orderedItems } = await database.query(
//           `
//             SELECT product_id, quantity FROM order_items WHERE order_id = $1
//           `,
//           [orderId]
//         );

//         // For each ordered item, reduce the product stock
//         for (const item of orderedItems) {
//           await database.query(
//             `UPDATE products SET stock = stock - $1 WHERE id = $2`,
//             [item.quantity, item.product_id]
//           );
//         }
//       } catch (error) {
//         return res
//           .status(500)
//           .send(`Error updating paid_at timestamp in orders table.`);
//       }
//     }
//     res.status(200).send({ received: true });
//   }
// );
app.use("/", sitemapRouter);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get("/", (req, res) => {
  res.send("✅ Vastramaya Backend is Running Successfully");
});

app.use(
  fileUpload({
    tempFileDir: "./uploads",
    useTempFiles: true,
  })
);

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/product", productRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/order", orderRouter);
app.use("/api/v1/payment", paymentRouter);
app.use("/api/v1/shipping", shippingRouter);
app.use("/api/v1/whatsapp", whatsappRouter);
app.use("/api/v1/discount", discountRouter);


await createTables();

app.use(errorMiddleware);

export default app;
