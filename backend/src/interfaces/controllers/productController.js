const ProductService = require(
  "../../application/services/productService"
);

class ProductController {

  constructor() {
    this.productService = new ProductService();
  }

  getAllProducts = async (req, res) => {
    try {

      const products =
        await this.productService.getAllProducts();

      res.json({
        success: true,
        count: products.length,
        products
      });

    } catch (error) {

      console.error(
        "❌ Get products error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Unable to load products.",
        error: error.message
      });

    }
  };

  getProductById = async (req, res) => {
    try {

      const product =
        await this.productService.getProductById(
          req.params.id
        );

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found."
        });
      }

      res.json({
        success: true,
        product
      });

    } catch (error) {

      console.error(
        "❌ Get product error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Unable to load product.",
        error: error.message
      });

    }
  };

  searchProducts = async (req, res) => {
    try {

      const products =
        await this.productService.searchProducts(
          req.body || {}
        );

      res.json({
        success: true,
        count: products.length,
        products
      });

    } catch (error) {

      console.error(
        "❌ Product search error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Unable to search products.",
        error: error.message
      });

    }
  };
}

module.exports = ProductController;