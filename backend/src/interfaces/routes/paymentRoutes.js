const express = require("express");

const PaymentController = require(
  "../controllers/paymentController"
);

const authMiddleware = require(
  "../middleware/authMiddleware"
);


const router =
  express.Router();


const paymentController =
  new PaymentController();


// =====================================================
// CREATE RAZORPAY ORDER
// =====================================================

router.post(
  "/create-order",
  authMiddleware,
  paymentController.createOrder
);


// =====================================================
// VERIFY RAZORPAY PAYMENT
// =====================================================

router.post(
  "/verify",
  authMiddleware,
  paymentController.verifyPayment
);


module.exports =
  router;