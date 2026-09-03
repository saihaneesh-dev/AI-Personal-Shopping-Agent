require("dotenv").config();

const path = require("path");
const mongoose = require("mongoose");

const Product = require("./productModel");

const products = require(
  path.join(
    __dirname,
    "..",
    "..",
    "..",
    "..",
    "data",
    "products.json"
  )
);
async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      family: 4
    });

    console.log("✅ MONGODB CONNECTED");

    await Product.deleteMany({});

    await Product.insertMany(products);

    console.log(
      `✅ ${products.length} products inserted into MongoDB`
    );

    await mongoose.connection.close();

    console.log("✅ Database connection closed");

  } catch (error) {

    console.error(
      "❌ SEEDING FAILED:",
      error.message
    );

    process.exit(1);
  }
}

seedProducts();