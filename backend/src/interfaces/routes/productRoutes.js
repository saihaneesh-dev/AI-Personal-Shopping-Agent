const express = require("express");

const ProductController = require(
  "../controllers/productController"
);

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const router = express.Router();

const productController =
  new ProductController();


// =====================================================
// GET ALL PRODUCTS
// =====================================================

router.get(
  "/",
  authMiddleware,
  productController.getAllProducts
);


// =====================================================
// GET PRODUCT BY ID
// =====================================================

router.get(
  "/:id",
  authMiddleware,
  productController.getProductById
);


// =====================================================
// SEARCH PRODUCTS
// =====================================================

router.post(
  "/search",
  authMiddleware,
  productController.searchProducts
);


module.exports = router;