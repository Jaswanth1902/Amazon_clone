/**
 * routes/cartRoutes.js
 * All cart routes are protected — user must be logged in (JWT required).
 *
 * GET    /api/cart   → Get current user's cart
 * POST   /api/cart   → Add item to cart
 * PUT    /api/cart   → Update item quantity
 * DELETE /api/cart   → Remove item from cart
 */

const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware");
const {
  getCart,
  addToCart,
  updateCart,
  removeFromCart,
} = require("../controllers/cartController");

// All routes below this line are protected
router.use(protect);

router.get("/", getCart);
router.post("/", addToCart);
router.put("/", updateCart);
router.delete("/", removeFromCart);

module.exports = router;
