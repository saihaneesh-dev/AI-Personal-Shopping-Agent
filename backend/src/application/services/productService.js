const ProductRepository = require(
  "../../infrastructure/repositories/productRepository"
);

class ProductService {

  constructor() {
    this.productRepository = new ProductRepository();
  }

  async getAllProducts() {
    return await this.productRepository.findAll();
  }

  async getProductById(id) {
    return await this.productRepository.findById(id);
  }

  async searchProducts(filters = {}) {
    return await this.productRepository.search(filters);
  }
}

module.exports = ProductService;