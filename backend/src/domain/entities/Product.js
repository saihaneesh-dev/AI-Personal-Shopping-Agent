class Product {
  constructor({
    id,
    name,
    brand,
    price,
    originalPrice,
    processor,
    ram,
    storage,
    gpu,
    display,
    batteryScore,
    weight,
    rating,
    seller,
    deliveryDays,
    useCases,
    priceHistory
  }) {
    this.id = id;
    this.name = name;
    this.brand = brand;
    this.price = Number(price);
    this.originalPrice = Number(originalPrice);
    this.processor = processor;
    this.ram = Number(ram);
    this.storage = Number(storage);
    this.gpu = gpu;
    this.display = display;
    this.batteryScore = Number(batteryScore);
    this.weight = Number(weight);
    this.rating = Number(rating);
    this.seller = seller;
    this.deliveryDays = Number(deliveryDays);
    this.useCases = Array.isArray(useCases) ? useCases : [];
    this.priceHistory = Array.isArray(priceHistory)
      ? priceHistory
      : [];
  }
}

module.exports = Product;