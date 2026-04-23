/**
 * routes/productRoutes.js
 * Defines public product endpoints.
 *
 * GET /api/products        → Get all products (supports ?category= ?search= ?page= ?limit=)
 * GET /api/products/:id    → Get single product by MongoDB ID
 */

const express = require("express");
const router = express.Router();
const {
  getAllProducts,
  getProductById,
} = require("../controllers/productController");

router.get("/", getAllProducts);
router.get("/:id", getProductById);

module.exports = router;
