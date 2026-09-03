const mongoose = require("mongoose");

async function connectDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      family: 4
    });

    console.log("✅ MONGODB CONNECTED");
  } catch (error) {
    console.log(
      "❌ MONGODB CONNECTION FAILED:",
      error.message
    );
  }
}

module.exports = connectDatabase;