import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import { v2 as cloudinary } from "cloudinary";
import database from "../database/db.js";
import { getAIRecommendation } from "../utils/getAIRecommendation.js";

// ======================================================
// CREATE PRODUCT
// ======================================================

export const createProduct = catchAsyncErrors(async (req, res, next) => {
  const { name, description, price, category, stock } = req.body;

  const created_by = req.user.id;

  if (!name || !description || !price || !category || !stock) {
    return next(
      new ErrorHandler("Please provide complete product details.", 400),
    );
  }

  // specifications/care arrive as JSON strings via FormData
  let specifications = [];
  let care = [];

  try {
    if (req.body.specifications) {
      specifications = JSON.parse(req.body.specifications);
    }

    if (req.body.care) {
      care = JSON.parse(req.body.care);
    }
  } catch (err) {
    return next(
      new ErrorHandler("Invalid specifications or care format.", 400),
    );
  }

  // --------------------------------------------------
  // UPLOAD IMAGES
  // --------------------------------------------------

  let uploadedImages = [];

  if (req.files && req.files.images) {
    const images = Array.isArray(req.files.images)
      ? req.files.images
      : [req.files.images];

    for (const image of images) {
      const result = await cloudinary.uploader.upload(image.tempFilePath, {
        folder: "saree_Product_Images",
        width: 1000,
        crop: "scale",
      });

      uploadedImages.push({
        url: result.secure_url,
        public_id: result.public_id,
      });
    }
  }

  // --------------------------------------------------
  // INSERT PRODUCT
  // --------------------------------------------------

  const product = await database.query(
    `INSERT INTO products
       (
         name,
         description,
         price,
         category,
         stock,
         images,
         specifications,
         care,
         created_by
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
    [
      name,
      description,
      price,
      category,
      stock,
      JSON.stringify(uploadedImages),
      JSON.stringify(specifications),
      JSON.stringify(care),
      created_by,
    ],
  );

  res.status(201).json({
    success: true,
    message: "Product created successfully.",
    product: product.rows[0],
  });
});

// ======================================================
// FETCH ALL PRODUCTS
// ======================================================

export const fetchAllProducts = catchAsyncErrors(async (req, res, next) => {
  const { availability, price, category, ratings, search } = req.query;

  const page = parseInt(req.query.page) || 1;

  const limit = 10;

  const offset = (page - 1) * limit;

  const conditions = [];
  let values = [];
  let index = 1;

  let paginationPlaceholders = {};

  // --------------------------------------------------
  // FILTER BY AVAILABILITY
  // --------------------------------------------------

  if (availability === "in-stock") {
    conditions.push("stock > 5");
  } else if (availability === "limited") {
    conditions.push("stock > 0 AND stock <= 5");
  } else if (availability === "out-of-stock") {
    conditions.push("stock = 0");
  }

  // --------------------------------------------------
  // FILTER BY PRICE
  // --------------------------------------------------

  if (price) {
    const [minPrice, maxPrice] = price.split("-");

    if (minPrice && maxPrice) {
      conditions.push(`price BETWEEN $${index} AND $${index + 1}`);

      values.push(minPrice, maxPrice);

      index += 2;
    }
  }

  // --------------------------------------------------
  // FILTER BY CATEGORY
  // --------------------------------------------------

  if (category) {
    conditions.push(`category ILIKE $${index}`);

    values.push(`%${category}%`);

    index++;
  }

  // --------------------------------------------------
  // FILTER BY RATING
  // --------------------------------------------------

  if (ratings) {
    conditions.push(`ratings >= $${index}`);

    values.push(ratings);

    index++;
  }

  // --------------------------------------------------
  // SEARCH
  // --------------------------------------------------

  if (search) {
    conditions.push(
      `(p.name ILIKE $${index}
          OR p.description ILIKE $${index})`,
    );

    values.push(`%${search}%`);

    index++;
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  // --------------------------------------------------
  // TOTAL PRODUCTS
  // --------------------------------------------------

  const totalProductsResult = await database.query(
    `SELECT COUNT(*)
         FROM products p
         ${whereClause}`,
    values,
  );

  const totalProducts = parseInt(totalProductsResult.rows[0].count);

  // --------------------------------------------------
  // PAGINATION
  // --------------------------------------------------

  paginationPlaceholders.limit = `$${index}`;

  values.push(limit);

  index++;

  paginationPlaceholders.offset = `$${index}`;

  values.push(offset);

  index++;

  // --------------------------------------------------
  // FETCH PRODUCTS WITH REVIEWS
  // --------------------------------------------------

  const query = `
      SELECT
        p.*,
        COUNT(r.id) AS review_count
      FROM products p
      LEFT JOIN reviews r
        ON p.id = r.product_id
      ${whereClause}
      GROUP BY p.id
      ORDER BY p.created_at DESC
      LIMIT ${paginationPlaceholders.limit}
      OFFSET ${paginationPlaceholders.offset}
    `;

  const result = await database.query(query, values);

  // --------------------------------------------------
  // FETCH NEW PRODUCTS
  // --------------------------------------------------

  const newProductsQuery = `
      SELECT
        p.*,
        COUNT(r.id) AS review_count
      FROM products p
      LEFT JOIN reviews r
        ON p.id = r.product_id
      WHERE p.created_at >=
        NOW() - INTERVAL '30 days'
      GROUP BY p.id
      ORDER BY p.created_at DESC
      LIMIT 8
    `;

  const newProductsResult = await database.query(newProductsQuery);

  // --------------------------------------------------
  // FETCH TOP RATED PRODUCTS
  // --------------------------------------------------

  const topRatedQuery = `
      SELECT
        p.*,
        COUNT(r.id) AS review_count
      FROM products p
      LEFT JOIN reviews r
        ON p.id = r.product_id
      WHERE p.ratings >= 4.5
      GROUP BY p.id
      ORDER BY
        p.ratings DESC,
        p.created_at DESC
      LIMIT 8
    `;

  const topRatedResult = await database.query(topRatedQuery);

  // --------------------------------------------------
  // RESPONSE
  // --------------------------------------------------

  res.status(200).json({
    success: true,
    products: result.rows,
    totalProducts,
    newProducts: newProductsResult.rows,
    topRatedProducts: topRatedResult.rows,
  });
});

// ======================================================
// UPDATE PRODUCT
// ======================================================

export const updateProduct6 = catchAsyncErrors(async (req, res, next) => {
  const { productId } = req.params;

  const { name, description, price, category, stock } = req.body;

  // --------------------------------------------------
  // VALIDATE BASIC PRODUCT DATA
  // --------------------------------------------------

  if (!name || !description || !price || !category || !stock) {
    return next(
      new ErrorHandler("Please provide complete product details.", 400),
    );
  }

  // --------------------------------------------------
  // GET CURRENT PRODUCT
  // --------------------------------------------------

  const productResult = await database.query(
    "SELECT * FROM products WHERE id = $1",
    [productId],
  );

  if (productResult.rows.length === 0) {
    return next(new ErrorHandler("Product not found.", 404));
  }

  const product = productResult.rows[0];

  // --------------------------------------------------
  // PARSE SPECIFICATIONS
  // --------------------------------------------------

  let specifications;
  let care;

  try {
    if (req.body.specifications !== undefined) {
      specifications =
        typeof req.body.specifications === "string"
          ? JSON.parse(req.body.specifications)
          : req.body.specifications;
    }

    if (req.body.care !== undefined) {
      care =
        typeof req.body.care === "string"
          ? JSON.parse(req.body.care)
          : req.body.care;
    }
  } catch (error) {
    return next(
      new ErrorHandler("Invalid specifications or care format.", 400),
    );
  }

  // --------------------------------------------------
  // PARSE IMAGE ORDER
  // --------------------------------------------------

  let imageOrder = [];

  try {
    if (req.body.imageOrder) {
      imageOrder =
        typeof req.body.imageOrder === "string"
          ? JSON.parse(req.body.imageOrder)
          : req.body.imageOrder;
    }
  } catch (error) {
    return next(new ErrorHandler("Invalid image order format.", 400));
  }

  // --------------------------------------------------
  // OLD IMAGES
  // --------------------------------------------------

  const oldImages = Array.isArray(product.images) ? product.images : [];

  // --------------------------------------------------
  // CREATE MAP OF EXISTING IMAGES
  // --------------------------------------------------

  const existingImageMap = new Map();

  oldImages.forEach((image) => {
    if (image.public_id) {
      existingImageMap.set(image.public_id, image);
    }
  });

  // --------------------------------------------------
  // GET NEW IMAGE FILES
  // --------------------------------------------------

  let newImageFiles = [];

  if (req.files && req.files.images) {
    newImageFiles = Array.isArray(req.files.images)
      ? req.files.images
      : [req.files.images];
  }

  // --------------------------------------------------
  // UPLOAD NEW IMAGES
  // --------------------------------------------------

  const uploadedNewImages = [];

  for (const image of newImageFiles) {
    const result = await cloudinary.uploader.upload(image.tempFilePath, {
      folder: "saree_Product_Images",
      width: 1000,
      crop: "scale",
    });

    uploadedNewImages.push({
      url: result.secure_url,
      public_id: result.public_id,
    });
  }

  // --------------------------------------------------
  // BUILD FINAL IMAGE ARRAY
  // --------------------------------------------------

  const finalImages = [];

  /*
   * Example:
   *
   * imageOrder:
   *
   * [
   *   "existing:abc",
   *   "new:0",
   *   "existing:def"
   * ]
   *
   * Result:
   *
   * [
   *   oldImageABC,
   *   newlyUploadedImage,
   *   oldImageDEF
   * ]
   */

  for (const imageToken of imageOrder) {
    // ----------------------------------------------
    // EXISTING IMAGE
    // ----------------------------------------------

    if (imageToken.startsWith("existing:")) {
      const publicId = imageToken.replace("existing:", "");

      const existingImage = existingImageMap.get(publicId);

      if (existingImage) {
        finalImages.push(existingImage);
      }
    }

    // ----------------------------------------------
    // NEW IMAGE
    // ----------------------------------------------
    else if (imageToken.startsWith("new:")) {
      const index = Number(imageToken.replace("new:", ""));

      const newImage = uploadedNewImages[index];

      if (newImage) {
        finalImages.push(newImage);
      }
    }
  }

  // --------------------------------------------------
  // DELETE REMOVED OLD IMAGES
  // --------------------------------------------------

  const finalPublicIds = new Set(finalImages.map((image) => image.public_id));

  for (const oldImage of oldImages) {
    if (oldImage.public_id && !finalPublicIds.has(oldImage.public_id)) {
      await cloudinary.uploader.destroy(oldImage.public_id);
    }
  }

  // --------------------------------------------------
  // UPDATE DATABASE
  // --------------------------------------------------

  const result = await database.query(
    `UPDATE products
         SET
           name = $1,
           description = $2,
           price = $3,
           category = $4,
           stock = $5,
           images = $6,
           specifications =
             COALESCE($7, specifications),
           care =
             COALESCE($8, care)
         WHERE id = $9
         RETURNING *`,
    [
      name,
      description,
      price,
      category,
      stock,

      JSON.stringify(finalImages),

      specifications !== undefined ? JSON.stringify(specifications) : null,

      care !== undefined ? JSON.stringify(care) : null,

      productId,
    ],
  );

  // --------------------------------------------------
  // RESPONSE
  // --------------------------------------------------

  res.status(200).json({
    success: true,
    message: "Product updated successfully.",
    updatedProduct: result.rows[0],
  });
});

// ======================================================
// DELETE PRODUCT
// ======================================================

export const deleteProduct = catchAsyncErrors(async (req, res, next) => {
  const { productId } = req.params;

  const product = await database.query("SELECT * FROM products WHERE id = $1", [
    productId,
  ]);

  if (product.rows.length === 0) {
    return next(new ErrorHandler("Product not found.", 404));
  }

  const images = product.rows[0].images;

  const deleteResult = await database.query(
    `DELETE FROM products
         WHERE id = $1
         RETURNING *`,
    [productId],
  );

  if (deleteResult.rows.length === 0) {
    return next(new ErrorHandler("Failed to delete product.", 500));
  }

  // --------------------------------------------------
  // DELETE IMAGES FROM CLOUDINARY
  // --------------------------------------------------

  if (images && images.length > 0) {
    for (const image of images) {
      if (image.public_id) {
        await cloudinary.uploader.destroy(image.public_id);
      }
    }
  }

  res.status(200).json({
    success: true,
    message: "Product deleted successfully.",
  });
});

// ======================================================
// FETCH SINGLE PRODUCT
// ======================================================

export const fetchSingleProduct = catchAsyncErrors(async (req, res, next) => {
  const { productId } = req.params;

  const result = await database.query(
    `
          SELECT
            p.*,
            COALESCE(
              json_agg(
                json_build_object(
                  'review_id', r.id,
                  'rating', r.rating,
                  'comment', r.comment,
                  'reviewer',
                  json_build_object(
                    'id', u.id,
                    'name', u.name,
                    'avatar', u.avatar
                  )
                )
              )
              FILTER (
                WHERE r.id IS NOT NULL
              ),
              '[]'
            ) AS reviews
          FROM products p
          LEFT JOIN reviews r
            ON p.id = r.product_id
          LEFT JOIN users u
            ON r.user_id = u.id
          WHERE p.id = $1
          GROUP BY p.id
          `,
    [productId],
  );

  res.status(200).json({
    success: true,
    message: "Product fetched successfully.",
    product: result.rows[0],
  });
});

// ======================================================
// POST PRODUCT REVIEW
// ======================================================

export const postProductReview = catchAsyncErrors(async (req, res, next) => {
  const { productId } = req.params;
  const { rating, comment } = req.body;
  if (!rating || !comment) {
    return next(new ErrorHandler("Please provide rating and comment.", 400));
  }

  const product = await database.query("SELECT * FROM products WHERE id = $1", [
    productId,
  ]);
  if (product.rows.length === 0) {
    return next(new ErrorHandler("Product not found.", 404));
  }

  const isAlreadyReviewed = await database.query(
    `
    SELECT * FROM reviews WHERE product_id = $1 AND user_id = $2
    `,
    [productId, req.user.id]
  );

  let review;

  if (isAlreadyReviewed.rows.length > 0) {
    review = await database.query(
      "UPDATE reviews SET rating = $1, comment = $2 WHERE product_id = $3 AND user_id = $4 RETURNING *",
      [rating, comment, productId, req.user.id]
    );
  } else {
    review = await database.query(
      "INSERT INTO reviews (product_id, user_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *",
      [productId, req.user.id, rating, comment]
    );
  }

  const allReviews = await database.query(
    `SELECT AVG(rating) AS avg_rating FROM reviews WHERE product_id = $1`,
    [productId]
  );

  const newAvgRating = allReviews.rows[0].avg_rating;

  const updatedProduct = await database.query(
    `
        UPDATE products SET ratings = $1 WHERE id = $2 RETURNING *
        `,
    [newAvgRating, productId]
  );

  res.status(200).json({
    success: true,
    message: "Review posted.",
    review: review.rows[0],
    product: updatedProduct.rows[0],
  });
});

  // ------------------------------------------------
  // GET PRODUCT
  // ------------------------------------------------

  const product = await database.query("SELECT * FROM products WHERE id = $1", [
    productId,
  ]);

  if (product.rows.length === 0) {
    return next(new ErrorHandler("Product not found.", 404));
  }

  // ------------------------------------------------
  // CHECK EXISTING REVIEW
  // ------------------------------------------------

  const isAlreadyReviewed = await database.query(
    `
          SELECT *
          FROM reviews
          WHERE product_id = $1
            AND user_id = $2
          `,
    [productId, req.user.id],
  );

  let review;

  // ------------------------------------------------
  // UPDATE EXISTING REVIEW
  // ------------------------------------------------

  if (isAlreadyReviewed.rows.length > 0) {
    review = await database.query(
      `
            UPDATE reviews
            SET
              rating = $1,
              comment = $2
            WHERE product_id = $3
              AND user_id = $4
            RETURNING *
            `,
      [rating, comment, productId, req.user.id],
    );
  }

  // ------------------------------------------------
  // CREATE NEW REVIEW
  // ------------------------------------------------
  else {
    review = await database.query(
      `
            INSERT INTO reviews
            (
              product_id,
              user_id,
              rating,
              comment
            )
            VALUES ($1, $2, $3, $4)
            RETURNING *
            `,
      [productId, req.user.id, rating, comment],
    );
  }

  // ------------------------------------------------
  // CALCULATE AVERAGE RATING
  // ------------------------------------------------

  const allReviews = await database.query(
    `
          SELECT AVG(rating) AS avg_rating
          FROM reviews
          WHERE product_id = $1
          `,
    [productId],
  );

  const newAvgRating = allReviews.rows[0].avg_rating;

  // ------------------------------------------------
  // UPDATE PRODUCT RATING
  // ------------------------------------------------

  const updatedProduct = await database.query(
    `
          UPDATE products
          SET ratings = $1
          WHERE id = $2
          RETURNING *
          `,
    [newAvgRating, productId],
  );

  res.status(200).json({
    success: true,
    message: "Review posted.",
    review: review.rows[0],
    product: updatedProduct.rows[0],
  });
});

// ======================================================
// DELETE REVIEW
// ======================================================

export const deleteReview = catchAsyncErrors(async (req, res, next) => {
  const { productId } = req.params;

  const review = await database.query(
    `
          DELETE FROM reviews
          WHERE product_id = $1
            AND user_id = $2
          RETURNING *
          `,
    [productId, req.user.id],
  );

  if (review.rows.length === 0) {
    return next(new ErrorHandler("Review not found.", 404));
  }

  // ------------------------------------------------
  // RECALCULATE RATING
  // ------------------------------------------------

  const allReviews = await database.query(
    `
          SELECT AVG(rating) AS avg_rating
          FROM reviews
          WHERE product_id = $1
          `,
    [productId],
  );

  const newAvgRating = allReviews.rows[0].avg_rating;

  // ------------------------------------------------
  // UPDATE RATING
  // ------------------------------------------------

  const updatedProduct = await database.query(
    `
          UPDATE products
          SET ratings = $1
          WHERE id = $2
          RETURNING *
          `,
    [newAvgRating, productId],
  );

  res.status(200).json({
    success: true,
    message: "Your review has been deleted.",
    review: review.rows[0],
    product: updatedProduct.rows[0],
  });
});

// ======================================================
// AI FILTERED PRODUCTS
// ======================================================

export const fetchAIFilteredProducts = catchAsyncErrors(
  async (req, res, next) => {
    const { userPrompt } = req.body;

    if (!userPrompt) {
      return next(new ErrorHandler("Provide a valid prompt.", 400));
    }

    // ------------------------------------------------
    // FILTER KEYWORDS
    // ------------------------------------------------

    const filterKeywords = (query) => {
      const stopWords = new Set([
        "the",
        "they",
        "them",
        "then",
        "I",
        "we",
        "you",
        "he",
        "she",
        "it",
        "is",
        "a",
        "an",
        "of",
        "and",
        "or",
        "to",
        "for",
        "from",
        "on",
        "who",
        "whom",
        "why",
        "when",
        "which",
        "with",
        "this",
        "that",
        "in",
        "at",
        "by",
        "be",
        "not",
        "was",
        "were",
        "has",
        "have",
        "had",
        "do",
        "does",
        "did",
        "so",
        "some",
        "any",
        "how",
        "can",
        "could",
        "should",
        "would",
        "there",
        "here",
        "just",
        "than",
        "because",
        "but",
        "its",
        "it's",
        "if",
        ".",
        ",",
        "!",
        "?",
        ">",
        "<",
        ";",
        "`",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9",
        "10",
      ]);

      return query
        .toLowerCase()
        .replace(/[^\w\s]/g, "")
        .split(/\s+/)
        .filter((word) => !stopWords.has(word))
        .map((word) => `%${word}%`);
    };

    const keywords = filterKeywords(userPrompt);

    // ------------------------------------------------
    // BASIC SQL FILTERING
    // ------------------------------------------------

    const result = await database.query(
      `
          SELECT *
          FROM products
          WHERE name ILIKE ANY($1)
             OR description ILIKE ANY($1)
             OR category ILIKE ANY($1)
          LIMIT 200;
          `,
      [keywords],
    );

    const filteredProducts = result.rows;

    if (filteredProducts.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No products found matching your prompt.",
        products: [],
      });
    }

    // ------------------------------------------------
    // AI FILTERING
    // ------------------------------------------------

    const { success, products } = await getAIRecommendation(
      req,
      res,
      userPrompt,
      filteredProducts,
    );

    res.status(200).json({
      success,
      message: "AI filtered products.",
      products,
    });
  },
);
