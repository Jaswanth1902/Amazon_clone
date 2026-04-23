/**
 * controllers/productController.js
 * Handles all product-related business logic.
 *
 * getAllProducts → return all products with optional category filter
 * getProductById → return a single product by its MongoDB _id
 */

const Product = require("../models/Product");

// ─────────────────────────────────────────────
// @desc    Get all products
// @route   GET /api/products
// @access  Public
// Supports: ?category=Electronics&page=1&limit=10
// ─────────────────────────────────────────────
const getAllProducts = async (req, res) => {
  try {
    const { category, page = 1, limit = 20, search } = req.query;

    // Build dynamic filter object
    const filter = {};
    if (category) filter.category = { $regex: category, $options: "i" };
    if (search) filter.title = { $regex: search, $options: "i" };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [products, total] = await Promise.all([
      Product.find(filter).skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Get Products Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching products.",
    });
  }
};

// ─────────────────────────────────────────────
// @desc    Get a single product by ID
// @route   GET /api/products/:id
// @access  Public
// ─────────────────────────────────────────────
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    // Handle invalid MongoDB ObjectId format
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "Invalid product ID." });
    }
    console.error("Get Product By ID Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching product.",
    });
  }
};

module.exports = { getAllProducts, getProductById };
