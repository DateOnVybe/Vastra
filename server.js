import { config } from "dotenv";
import { v2 as cloudinary } from "cloudinary";

// ✅ Load environment variables FIRST
config({ path: "./config/config.env" }); // Change this path if your file is elsewhere

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLIENT_NAME,
  api_key: process.env.CLOUDINARY_CLIENT_API,
  api_secret: process.env.CLOUDINARY_CLIENT_SECRET,
});

// Import app AFTER loading .env
const { default: app } = await import("./app.js");

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server is running on port ${process.env.PORT || 5000}`);
});