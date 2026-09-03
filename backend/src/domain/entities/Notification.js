class Notification {

  constructor({
    id = null,
    userId,
    type = "info",
    title,
    message,
    icon = "🔔",
    read = false,
    createdAt = new Date()
  }) {

    this.id = id;

    this.userId =
      userId;

    this.type =
      String(type || "info").trim();

    this.title =
      String(title || "").trim();

    this.message =
      String(message || "").trim();

    this.icon =
      icon || "🔔";

    this.read =
      Boolean(read);

    this.createdAt =
      createdAt;

  }

}

module.exports = Notification;