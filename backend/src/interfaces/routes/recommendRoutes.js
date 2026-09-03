// =========================================================
// AI SHOPPING AGENT — RECOMMENDATION ROUTES
// =========================================================

const express = require("express");

// =========================================================
// CONTROLLER
// =========================================================

const RecommendController = require(
  "../controllers/recommendController"
);

// =========================================================
// USE CASE
// =========================================================

const RecommendProduct = require(
  "../../application/usecases/recommendProduct"
);

// =========================================================
// REPOSITORY
// =========================================================

const ProductRepository = require(
  "../../infrastructure/repositories/productRepository"
);

// =========================================================
// AUTHENTICATION
// =========================================================

const authMiddleware = require(
  "../middleware/authMiddleware"
);


// =========================================================
// ROUTER
// =========================================================

const router = express.Router();


// =========================================================
// DEPENDENCY INJECTION
// =========================================================

// Repository
const productRepository =
  new ProductRepository();


// Use Case
const recommendProduct =
  new RecommendProduct(
    productRepository
  );


// Controller
const recommendController =
  new RecommendController(
    recommendProduct
  );


// =========================================================
// RECOMMEND LAPTOP
// =========================================================

router.post(
  "/",
  authMiddleware,
  recommendController.recommend
);


// =========================================================
// EXPORT
// =========================================================

module.exports = router;