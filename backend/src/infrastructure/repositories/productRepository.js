const Product = require("../database/productModel");

class ProductRepository {

  // ============================================
  // GET ALL PRODUCTS
  // ============================================

  async findAll() {
    return await Product.find().lean();
  }


  // ============================================
  // GET PRODUCT BY ID
  // ============================================

  async findById(id) {
    return await Product.findOne({
      id: String(id)
    }).lean();
  }


  // ============================================
  // SEARCH PRODUCTS
  // ============================================

  async search(filters = {}) {

    const query = {};


    // ==========================================
    // MAXIMUM PRICE
    // ==========================================

    if (
      filters.maxPrice !== undefined &&
      filters.maxPrice !== null &&
      filters.maxPrice !== ""
    ) {

      const maxPrice = Number(filters.maxPrice);

      if (!Number.isNaN(maxPrice)) {
        query.price = {
          $lte: maxPrice
        };
      }

    }


    // ==========================================
    // MINIMUM RATING
    // ==========================================

    if (
      filters.minRating !== undefined &&
      filters.minRating !== null &&
      filters.minRating !== ""
    ) {

      const minRating = Number(filters.minRating);

      if (!Number.isNaN(minRating)) {
        query.rating = {
          $gte: minRating
        };
      }

    }


    // ==========================================
    // MAXIMUM DELIVERY DAYS
    // ==========================================

    if (
      filters.maxDeliveryDays !== undefined &&
      filters.maxDeliveryDays !== null &&
      filters.maxDeliveryDays !== ""
    ) {

      const maxDays =
        Number(filters.maxDeliveryDays);

      if (!Number.isNaN(maxDays)) {

        query.deliveryDays = {
          $lte: maxDays
        };

      }

    }


    // ==========================================
    // USE CASE
    // ==========================================

    if (filters.useCase) {

      query.useCases = {
        $in: [filters.useCase]
      };

    }


    // ==========================================
    // GET FROM MONGODB
    // ==========================================

    const results =
      await Product.find(query)
        .sort({
          rating: -1,
          price: 1
        })
        .lean();


    return results;
  }

}

module.exports = ProductRepository;