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
import database from "./database/db.js";
import passport from "./config/passport.js";
import shippingRouter from "./router/shippingRoutes.js";
import paymentRouter from "./router/paymentRoutes.js";
import whatsappRouter from "./router/whatsappRouter.js";
import sitemapRouter from "./router/sitemapRoutes.js";

// Load environment variables FIRST
config({ path: "./config/config.env" });

const app = express();

const allowedOrigins = [
  "https://vastramaya.co.in",
  "https://www.vastramaya.co.in",
  "https://vastra77ashwini.vastramaya.co.in",
  "http://localhost:5173",
  "http://localhost:5174",
];

app.use(
  cors({
    origin: (origin, callback) => {
      console.log("CORS Request Origin:", origin);

      // Allow server-to-server requests, Postman, etc.
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error("CORS BLOCKED:", origin);
      return callback(new Error(`CORS not allowed for origin: ${origin}`));
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// Initialize Passport AFTER CORS
app.use(passport.initialize());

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

createTables();

app.use(errorMiddleware);

export default app;