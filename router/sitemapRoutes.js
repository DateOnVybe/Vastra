import express from "express";
import database from "../database/db.js";

const router = express.Router();

router.get("/sitemap.xml", async (req, res) => {
  try {
    const { rows: products } = await database.query(
      `SELECT id, created_at FROM products`
    );

    const staticPages = [
      { url: "", priority: "1.0" },
      { url: "/products", priority: "0.9" },
      { url: "/about", priority: "0.5" },
      { url: "/contact", priority: "0.5" },
      { url: "/faq", priority: "0.4" },
      { url: "/shipping", priority: "0.3" },
      { url: "/returns", priority: "0.3" },
      { url: "/privacy", priority: "0.3" },
      { url: "/terms", priority: "0.3" },
    ];

    const baseUrl = "https://vastramaya.co.in";

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    staticPages.forEach((page) => {
      xml += `  <url>\n    <loc>${baseUrl}${page.url}</loc>\n    <priority>${page.priority}</priority>\n  </url>\n`;
    });

    products.forEach((product) => {
      xml += `  <url>\n    <loc>${baseUrl}/product/${product.id}</loc>\n    <lastmod>${new Date(
        product.created_at
      ).toISOString().split("T")[0]}</lastmod>\n    <priority>0.8</priority>\n  </url>\n`;
    });

    xml += `</urlset>`;

    res.header("Content-Type", "application/xml");
    res.send(xml);
  } catch (error) {
    console.error("Sitemap generation error:", error);
    res.status(500).send("Error generating sitemap.");
  }
});

export default router;