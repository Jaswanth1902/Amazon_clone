/**
 * utils/seedProducts.js
 * Seeds the DB with sample Amazon-like products.
 *
 * Run standalone: npm run seed
 * (Works with both Memory DB and Atlas — reads USE_MEMORY_DB from .env)
 *
 * Also exported as `seedProducts()` for auto-seeding in dev mode.
 */

require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/Product");
const connectDB = require("../config/db");

const dummyProducts = [
  {
    title: "Apple iPhone 15 Pro Max (256GB) - Natural Titanium",
    description:
      "iPhone 15 Pro Max features a strong and light aerospace-grade titanium design. A17 Pro chip with 6-core GPU. 48MP main camera with 5x Telephoto. Action button for quick controls.",
    price: 1199.99,
    image: "https://m.media-amazon.com/images/I/81SigpJN1KL._AC_SX679_.jpg",
    category: "Electronics",
    stock: 50,
    rating: 4.8,
    numReviews: 2134,
  },
  {
    title: 'Samsung 65" Class QLED 4K Smart TV (2023)',
    description:
      "Quantum HDR, 120Hz refresh rate, Alexa built-in, slim design. Experience true-to-life color with Quantum Dot technology producing 100% color volume.",
    price: 999.99,
    image: "https://m.media-amazon.com/images/I/71vuljNlsWL._AC_SX679_.jpg",
    category: "Electronics",
    stock: 30,
    rating: 4.6,
    numReviews: 876,
  },
  {
    title: "Sony WH-1000XM5 Wireless Noise Canceling Headphones",
    description:
      "Industry-leading noise canceling with Auto NC Optimizer. Up to 30 hours battery life with quick charge. Crystal clear hands-free calling.",
    price: 349.99,
    image: "https://m.media-amazon.com/images/I/61vGs4fUfBL._AC_SX679_.jpg",
    category: "Electronics",
    stock: 120,
    rating: 4.7,
    numReviews: 4321,
  },
  {
    title: "Apple MacBook Air 13-inch M2 Chip (2022) - Midnight",
    description:
      "Strikingly thin redesign. Supercharged by M2 chip. MagSafe charging port, 18-hour battery, 13.6-inch Liquid Retina display. 8GB RAM, 256GB SSD.",
    price: 1099.0,
    image: "https://m.media-amazon.com/images/I/71TPda7cwUL._AC_SX679_.jpg",
    category: "Computers",
    stock: 40,
    rating: 4.9,
    numReviews: 3218,
  },
  {
    title: "Kindle Paperwhite (16 GB) — Agave Green",
    description:
      "The thinnest, lightest Kindle Paperwhite ever. 6.8-inch display with adjustable warm light, 300 ppi glare-free, 10 weeks of battery life. Waterproof (IPX8).",
    price: 139.99,
    image: "https://m.media-amazon.com/images/I/71mG5rTNNRL._AC_SX679_.jpg",
    category: "Electronics",
    stock: 200,
    rating: 4.6,
    numReviews: 9870,
  },
  {
    title: "Nike Air Max 270 Men's Shoes - Black/White",
    description:
      "The Nike Air Max 270 delivers visible cushioning under every step. Large Max Air unit provides exceptional comfort for all-day wear.",
    price: 150.0,
    image: "https://m.media-amazon.com/images/I/71Z-XBVzCML._AC_SX679_.jpg",
    category: "Shoes",
    stock: 85,
    rating: 4.4,
    numReviews: 1243,
  },
  {
    title: "Instant Pot Duo 7-in-1 Electric Pressure Cooker, 6 Quart",
    description:
      "7 appliances in 1: pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker and warmer. Up to 70% faster than traditional cooking.",
    price: 79.95,
    image: "https://m.media-amazon.com/images/I/71V1BpRGosL._AC_SX679_.jpg",
    category: "Kitchen",
    stock: 150,
    rating: 4.7,
    numReviews: 15634,
  },
  {
    title: "LEGO Star Wars Millennium Falcon 75257",
    description:
      "Build the iconic Millennium Falcon! Features rotating gun turrets, lowerable landing legs, opening cockpit. 1351 pieces. For ages 9+.",
    price: 159.99,
    image: "https://m.media-amazon.com/images/I/81z7-ncO6rL._AC_SX679_.jpg",
    category: "Toys",
    stock: 60,
    rating: 4.9,
    numReviews: 5421,
  },
  {
    title: "The Psychology of Money by Morgan Housel",
    description:
      "Doing well with money isn't necessarily about what you know. It's about how you behave. Timeless lessons on wealth, greed, and happiness.",
    price: 14.99,
    image: "https://m.media-amazon.com/images/I/71g2ednj0JL._AC_SX679_.jpg",
    category: "Books",
    stock: 500,
    rating: 4.8,
    numReviews: 28763,
  },
  {
    title: "Logitech MX Master 3S Wireless Performance Mouse",
    description:
      "8K DPI any-surface tracking, ultra-fast MagSpeed scrolling, quiet clicks. Ergonomic design for all-day comfort. Works on glass. USB-C charging.",
    price: 99.99,
    image: "https://m.media-amazon.com/images/I/61ni3t1ryQL._AC_SX679_.jpg",
    category: "Computers",
    stock: 90,
    rating: 4.7,
    numReviews: 6782,
  },
];

/**
 * Exported function — used by server.js for auto-seeding in memory DB mode.
 * Skips seeding if products already exist.
 */
const seedProducts = async () => {
  try {
    const existingCount = await Product.countDocuments();
    if (existingCount > 0) {
      console.log(`📦 ${existingCount} products already in DB — skipping seed.`);
      return;
    }
    await Product.insertMany(dummyProducts);
    console.log(`✅ Auto-seeded ${dummyProducts.length} products.`);
  } catch (error) {
    console.error("❌ Auto-seed Error:", error.message);
  }
};

/**
 * Standalone seed script — run via: npm run seed
 */
const seedStandalone = async () => {
  await connectDB();
  try {
    await Product.deleteMany({});
    console.log("🗑️  Cleared existing products.");
    const inserted = await Product.insertMany(dummyProducts);
    console.log(`✅ Seeded ${inserted.length} products successfully!\n`);
    inserted.forEach((p, i) => {
      console.log(`  ${i + 1}. [${p.category}] ${p.title} — $${p.price}`);
    });
  } catch (error) {
    console.error("❌ Seeding Error:", error.message);
  } finally {
    await mongoose.connection.close();
    console.log("\n🔌 MongoDB connection closed.");
    process.exit(0);
  }
};

// Only run standalone if this file is called directly (not required)
if (require.main === module) {
  seedStandalone();
}

module.exports = { seedProducts };
