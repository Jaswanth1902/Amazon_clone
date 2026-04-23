/**
 * models/Cart.js
 * Mongoose schema for the Cart collection.
 * Each user has one cart document containing an array of items.
 * Each item references a Product and has a quantity.
 */

const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"],
      default: 1,
    },
  },
  { _id: false } // no need for a separate _id on each sub-document
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // one cart per user
    },
    items: [cartItemSchema],
  },
  {
    timestamps: true,
  }
);

// Virtual field: total price (requires populated product docs)
cartSchema.virtual("totalPrice").get(function () {
  return this.items.reduce((total, item) => {
    if (item.product && item.product.price) {
      return total + item.product.price * item.quantity;
    }
    return total;
  }, 0);
});

module.exports = mongoose.model("Cart", cartSchema);
