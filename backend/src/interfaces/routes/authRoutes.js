const express = require("express");

const AuthController = require(
  "../controllers/authController"
);

const router = express.Router();

const authController =
  new AuthController();


// =====================================================
// REGISTER
// =====================================================

router.post(
  "/register",
  authController.register
);


// =====================================================
// LOGIN
// =====================================================

router.post(
  "/login",
  authController.login
);


module.exports = router;