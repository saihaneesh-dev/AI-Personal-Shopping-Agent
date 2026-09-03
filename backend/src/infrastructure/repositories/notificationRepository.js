const mongoose = require("mongoose");


// =====================================================
// NOTIFICATION SCHEMA
// =====================================================

const notificationSchema =
  new mongoose.Schema(
    {

      userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true
      },


      type: {
        type: String,
        default: "info"
      },


      title: {
        type: String,
        required: true
      },


      message: {
        type: String,
        required: true
      },


      icon: {
        type: String,
        default: "🔔"
      },


      read: {
        type: Boolean,
        default: false
      }

    },
    {
      timestamps: true
    }
  );


// =====================================================
// MODEL
// =====================================================

const NotificationModel =
  mongoose.models.Notification ||
  mongoose.model(
    "Notification",
    notificationSchema
  );


// =====================================================
// REPOSITORY
// =====================================================

class NotificationRepository {


  // ===================================================
  // CREATE NOTIFICATION
  // ===================================================

  async create({
    userId,
    type = "info",
    title,
    message,
    icon = "🔔"
  }) {

    const notification =
      await NotificationModel.create({

        userId,

        type,

        title,

        message,

        icon,

        read: false

      });


    return notification;

  }


  // ===================================================
  // GET USER NOTIFICATIONS
  // ===================================================

  async findByUserId(
    userId
  ) {

    return await NotificationModel
      .find({
        userId
      })
      .sort({
        createdAt: -1
      });

  }


  // ===================================================
  // MARK ALL AS READ
  // ===================================================

  async markAllAsRead(
    userId
  ) {

    return await NotificationModel.updateMany(
      {
        userId,
        read: false
      },
      {
        $set: {
          read: true
        }
      }
    );

  }


  // ===================================================
  // COUNT UNREAD
  // ===================================================

  async countUnread(
    userId
  ) {

    return await NotificationModel.countDocuments({
      userId,
      read: false
    });

  }

}


// =====================================================
// EXPORT
// =====================================================

module.exports =
  new NotificationRepository();