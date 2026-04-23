/**
 * controllers/cartController.js
 * Handles all cart operations for authenticated users.
 *
 * addToCart     → POST   /api/cart   — Add product or increment quantity
 * updateCart    → PUT    /api/cart   — Set specific quantity for a product
 * removeFromCart→ DELETE /api/cart   — Remove a product from cart
 * getCart       → GET    /api/cart   — Get the current user's cart
 */

const Cart = require("../models/Cart");
const Product = require("../models/Product");

// ─────────────────────────────────────────────
// @desc    Get current user's cart
// @route   GET /api/cart
// @access  Private
// ─────────────────────────────────────────────
const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
      "title price image category stock"
    );

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Your cart is empty.",
        cart: { items: [], totalPrice: 0 },
      });
    }

    // Calculate total price
    const totalPrice = cart.items.reduce((total, item) => {
      return total + (item.product?.price || 0) * item.quantity;
    }, 0);

    return res.status(200).json({
      success: true,
      cart: {
        _id: cart._id,
        items: cart.items,
        totalPrice: parseFloat(totalPrice.toFixed(2)),
      },
    });
  } catch (error) {
    console.error("Get Cart Error:", error.message);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─────────────────────────────────────────────
// @desc    Add item to cart (or increment if exists)
// @route   POST /api/cart
// @access  Private
// Body: { productId, quantity }
// ─────────────────────────────────────────────
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res
        .status(400)
        .json({ success: false, message: "productId is required." });
    }

    if (quantity < 1) {
      return res
        .status(400)
        .json({ success: false, message: "Quantity must be at least 1." });
    }

    // Check product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }

    // Check stock
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} units available in stock.`,
      });
    }

    // Find or create cart
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      // Create new cart for user
      cart = new Cart({
        user: req.user._id,
        items: [{ product: productId, quantity }],
      });
    } else {
      // Check if product already in cart
      const itemIndex = cart.items.findIndex(
        (item) => item.product.toString() === productId
      );

      if (itemIndex > -1) {
        // Product exists in cart → increment quantity
        cart.items[itemIndex].quantity += quantity;
      } else {
        // New product → push to items array
        cart.items.push({ product: productId, quantity });
      }
    }

    await cart.save();

    // Return populated cart
    const updatedCart = await Cart.findById(cart._id).populate(
      "items.product",
      "title price image category"
    );

    return res.status(200).json({
      success: true,
      message: "Item added to cart.",
      cart: updatedCart,
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "Invalid product ID." });
    }
    console.error("Add To Cart Error:", error.message);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─────────────────────────────────────────────
// @desc    Update item quantity in cart
// @route   PUT /api/cart
// @access  Private
// Body: { productId, quantity }
// ─────────────────────────────────────────────
const updateCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || quantity === undefined) {
      return res
        .status(400)
        .json({ success: false, message: "productId and quantity are required." });
    }

    if (quantity < 1) {
      return res
        .status(400)
        .json({ success: false, message: "Quantity must be at least 1. Use DELETE to remove an item." });
    }

    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ success: false, message: "Cart not found." });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex === -1) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found in cart." });
    }

    // Update quantity
    cart.items[itemIndex].quantity = quantity;
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate(
      "items.product",
      "title price image category"
    );

    return res.status(200).json({
      success: true,
      message: "Cart updated successfully.",
      cart: updatedCart,
    });
  } catch (error) {
    console.error("Update Cart Error:", error.message);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─────────────────────────────────────────────
// @desc    Remove item from cart
// @route   DELETE /api/cart
// @access  Private
// Body: { productId }
// ─────────────────────────────────────────────
const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res
        .status(400)
        .json({ success: false, message: "productId is required." });
    }

    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ success: false, message: "Cart not found." });
    }

    const initialLength = cart.items.length;

    // Filter out the item to remove
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    if (cart.items.length === initialLength) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found in cart." });
    }

    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate(
      "items.product",
      "title price image category"
    );

    return res.status(200).json({
      success: true,
      message: "Item removed from cart.",
      cart: updatedCart,
    });
  } catch (error) {
    console.error("Remove From Cart Error:", error.message);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

module.exports = { getCart, addToCart, updateCart, removeFromCart };
