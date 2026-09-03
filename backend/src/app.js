const express = require("express");
const cors = require("cors");

const connectDatabase = require(
  "./infrastructure/database/mongo"
);

const productRoutes = require(
  "./interfaces/routes/productRoutes"
);

const intentRoutes = require(
  "./interfaces/routes/intentRoutes"
);

const recommendRoutes = require(
  "./interfaces/routes/recommendRoutes"
);

const authRoutes = require(
  "./interfaces/routes/authRoutes"
);

const notificationRoutes = require(
  "./interfaces/routes/notificationRoutes"
);

const paymentRoutes = require(
  "./interfaces/routes/paymentRoutes"
);


const app = express();


// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());

app.use(express.json());


// =====================================================
// MONGODB
// =====================================================

connectDatabase();


// =====================================================
// AUTHENTICATION ROUTES
// =====================================================

app.use(
  "/api/auth",
  authRoutes
);


app.use(
  "/api/notifications",
  notificationRoutes
);


// =====================================================
// PRODUCT ROUTES
// =====================================================

app.use(
  "/api/products",
  productRoutes
);


// =====================================================
// AI INTENT ROUTES
// =====================================================

app.use(
  "/api/intent",
  intentRoutes
);


// =====================================================
// RECOMMENDATION ROUTES
// =====================================================

app.use(
  "/api/recommend",
  recommendRoutes
);


// =====================================================
// PAYMENT ROUTES
// =====================================================

app.use(
  "/api/payment",
  paymentRoutes
);


// =====================================================
// HEALTH CHECK
// =====================================================

app.get(
  "/api/health",
  (req, res) => {

    res.json({

      success: true,

      message:
        "AI Shopping Agent backend is running"

    });

  }
);


module.exports =
  app;