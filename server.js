import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { v2 as cloudinary } from "cloudinary";

config({ path: fileURLToPath(new URL("./.env", import.meta.url)), quiet: true });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLIENT_NAME,
  api_key: process.env.CLOUDINARY_CLIENT_API,
  api_secret: process.env.CLOUDINARY_CLIENT_SECRET,
});

// Load configuration before importing modules that read it at startup.
const { default: app } = await import("./app.js");

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server is running on port ${process.env.PORT || 5000}`);
});