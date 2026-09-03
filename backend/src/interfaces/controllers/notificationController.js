const notificationRepository =
  require(
    "../../infrastructure/repositories/notificationRepository"
  );


// =====================================================
// NOTIFICATION CONTROLLER
// =====================================================

class NotificationController {


  // ===================================================
  // GET USER NOTIFICATIONS
  // GET /api/notifications
  // ===================================================

  getNotifications =
    async (req, res) => {

      try {

        const userId =
          req.user?.id ||
          req.user?._id;


        if (!userId) {

          return res.status(401).json({

            success: false,

            message:
              "User authentication required."

          });

        }


        const notifications =
          await notificationRepository.findByUserId(
            userId
          );


        const unreadCount =
          await notificationRepository.countUnread(
            userId
          );


        return res.json({

          success: true,

          notifications,

          unreadCount

        });

      } catch (error) {

        console.error(
          "❌ Get notifications error:",
          error
        );


        return res.status(500).json({

          success: false,

          message:
            "Unable to load notifications."

        });

      }

    };


  // ===================================================
  // MARK ALL NOTIFICATIONS AS READ
  // PUT /api/notifications/read-all
  // ===================================================

  markAllAsRead =
    async (req, res) => {

      try {

        const userId =
          req.user?.id ||
          req.user?._id;


        if (!userId) {

          return res.status(401).json({

            success: false,

            message:
              "User authentication required."

          });

        }


        await notificationRepository.markAllAsRead(
          userId
        );


        return res.json({

          success: true,

          message:
            "All notifications marked as read.",

          unreadCount: 0

        });

      } catch (error) {

        console.error(
          "❌ Mark notifications read error:",
          error
        );


        return res.status(500).json({

          success: false,

          message:
            "Unable to update notifications."

        });

      }

    };

}


// =====================================================
// EXPORT
// =====================================================

module.exports =
  new NotificationController();