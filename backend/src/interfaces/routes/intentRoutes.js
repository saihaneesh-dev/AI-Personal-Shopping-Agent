const express = require("express");

const IntentController = require(
  "../controllers/intentController"
);

const authMiddleware = require(
  "../middleware/authMiddleware"
);


const router = express.Router();

const intentController =
  new IntentController();


// ============================================
// EXTRACT SHOPPING INTENT
// ============================================

router.post(
  "/",
  authMiddleware,
  intentController.extract
);


module.exports = router;