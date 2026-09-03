const express = require("express");

const notificationController =
  require(
    "../controllers/notificationController"
  );

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const router = express.Router();


// =====================================================
// GET NOTIFICATIONS
// GET /api/notifications
// =====================================================

router.get(
  "/",
  authMiddleware,
  notificationController.getNotifications
);


// =====================================================
// MARK ALL AS READ
// PUT /api/notifications/read-all
// =====================================================

router.put(
  "/read-all",
  authMiddleware,
  notificationController.markAllAsRead
);


module.exports = router;