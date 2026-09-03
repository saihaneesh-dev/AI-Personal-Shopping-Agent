const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true
    },

    name: {
      type: String,
      required: true
    },

    brand: {
      type: String,
      required: true
    },

    price: {
      type: Number,
      required: true
    },

    originalPrice: {
      type: Number
    },

    processor: {
      type: String
    },

    ram: {
      type: Number
    },

    storage: {
      type: Number
    },

    gpu: {
      type: String
    },

    display: {
      type: String
    },

    batteryScore: {
      type: Number
    },

    weight: {
      type: Number
    },

    rating: {
      type: Number
    },

    seller: {
      type: String
    },

    deliveryDays: {
      type: Number
    },

    useCases: {
      type: [String],
      default: []
    },

    priceHistory: {
      type: [Number],
      default: []
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "Product",
  productSchema
);