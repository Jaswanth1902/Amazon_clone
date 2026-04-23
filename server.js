/**
 * server.js — Entry point for the Amazon Clone Backend API
 *
 * ✅ Works immediately with USE_MEMORY_DB=true (no MongoDB install needed)
 * ✅ Switch to MongoDB Atlas for persistent cloud DB
 */

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Load env vars FIRST before anything else
dotenv.config();

const app = express();

// ─────────────────────────────────────────────
// Global Middleware
// ─────────────────────────────────────────────

app.use(
  cors({
    origin: "*", // Change to your frontend URL in production
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─────────────────────────────────────────────
// Request Logger (dev only)
// ─────────────────────────────────────────────
if (process.env.NODE_ENV === "development") {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
  });
}

// ─────────────────────────────────────────────
// API Routes
// ─────────────────────────────────────────────

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);

// ─────────────────────────────────────────────
// Health Check / API Docs
// ─────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "🛒 Amazon Clone API is running!",
    version: "1.0.0",
    db: process.env.USE_MEMORY_DB === "true" ? "In-Memory MongoDB" : "MongoDB Atlas",
    endpoints: {
      auth: {
        signup: "POST /api/auth/signup",
        login:  "POST /api/auth/login",
      },
      products: {
        getAll: "GET  /api/products",
        search: "GET  /api/products?search=phone&category=Electronics&page=1&limit=10",
        getOne: "GET  /api/products/:id",
      },
      cart: {
        getCart:    "GET    /api/cart  🔒",
        addItem:    "POST   /api/cart  🔒",
        updateItem: "PUT    /api/cart  🔒",
        removeItem: "DELETE /api/cart  🔒",
      },
    },
    note: "🔒 = Requires Authorization: Bearer <token> header",
  });
});

// ─────────────────────────────────────────────
// 404 Handler
// ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ─────────────────────────────────────────────
// Global Error Handler
// ─────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error("Unhandled Error:", err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "An unexpected server error occurred.",
  });
});

// ─────────────────────────────────────────────
// Boot: Connect DB → Auto-Seed → Start Server
// ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  // Auto-seed products when using in-memory DB (so it's ready to use immediately)
  if (process.env.USE_MEMORY_DB === "true") {
    const { seedProducts } = require("./utils/seedProducts");
    await seedProducts();
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 Server running in ${process.env.NODE_ENV || "development"} mode`);
    console.log(`📡 API URL  : http://localhost:${PORT}`);
    console.log(`📄 API Docs : http://localhost:${PORT}/`);
    console.log(
      process.env.USE_MEMORY_DB === "true"
        ? "🧠 DB Mode  : In-Memory (data resets on restart)"
        : "☁️  DB Mode  : MongoDB Atlas (persistent)\n"
    );
  });
};

startServer();
