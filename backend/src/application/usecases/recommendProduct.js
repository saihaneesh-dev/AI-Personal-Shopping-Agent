class RecommendProduct {

  constructor(productRepository) {
    this.productRepository = productRepository;
  }


  // =====================================================
  // NORMALIZE TEXT
  // =====================================================

  normalize(value) {

    return String(value || "")
      .trim()
      .toLowerCase();

  }


  // =====================================================
  // CHECK USE CASE
  // =====================================================

  hasUseCase(product, useCase) {

    if (!useCase) {
      return true;
    }

    return Array.isArray(product.useCases) &&
      product.useCases.some(
        item =>
          this.normalize(item) ===
          this.normalize(useCase)
      );

  }


  // =====================================================
  // CHECK FEATURE
  // =====================================================

  productMatchesFeature(product, feature) {

    const f =
      this.normalize(feature);


    // ===================================================
    // USE CASE
    // ===================================================

    if (
      Array.isArray(product.useCases) &&
      product.useCases.some(
        useCase =>
          f.includes(this.normalize(useCase)) ||
          this.normalize(useCase).includes(f)
      )
    ) {

      return true;

    }


    // ===================================================
    // BATTERY
    // ===================================================

    if (
      f.includes("battery") ||
      f.includes("long battery") ||
      f.includes("good battery")
    ) {

      return (
        Number(product.batteryScore || 0) >= 85
      );

    }


    // ===================================================
    // LIGHTWEIGHT
    // ===================================================

    if (
      f.includes("lightweight") ||
      f.includes("light weight") ||
      f.includes("portable")
    ) {

      return (
        Number(product.weight || 99) <= 1.5
      );

    }


    // ===================================================
    // OLED
    // ===================================================

    if (
      f.includes("oled")
    ) {

      return this.normalize(
        product.display
      ).includes("oled");

    }


    // ===================================================
    // STORAGE
    // ===================================================

    if (
      f.includes("storage") ||
      f.includes("large storage") ||
      f.includes("1tb")
    ) {

      return (
        Number(product.storage || 0) >= 1024
      );

    }


    // ===================================================
    // HIGH REFRESH RATE
    // ===================================================

    if (
      f.includes("refresh") ||
      f.includes("144hz") ||
      f.includes("165hz")
    ) {

      const display =
        this.normalize(
          product.display
        );

      return (
        display.includes("144hz") ||
        display.includes("165hz") ||
        display.includes("240hz")
      );

    }


    return false;

  }


  // =====================================================
  // CALCULATE PRODUCT SCORE
  // =====================================================

  calculateScore(product, intent) {

    let score = 0;

    const reasons = [];


    // ===================================================
    // CATEGORY
    // ===================================================

    if (
      intent.category &&
      this.normalize(product.category) ===
      this.normalize(intent.category)
    ) {

      score += 10;

      reasons.push(
        `Matches ${intent.category} category`
      );

    }


    // ===================================================
    // BUDGET
    // ===================================================

    if (
      intent.budget !== null &&
      intent.budget !== undefined
    ) {

      const price =
        Number(product.price || 0);

      const budget =
        Number(intent.budget);


      if (price <= budget) {

        score += 30;

        reasons.push(
          `Within ₹${budget.toLocaleString()} budget`
        );


        // Extra points for good value

        if (
          price <= budget * 0.85
        ) {

          score += 5;

          reasons.push(
            "Good value within budget"
          );

        }

      } else {

        score -= 50;

        reasons.push(
          "Above your budget"
        );

      }

    } else {

      score += 10;

    }


    // ===================================================
    // FEATURES
    // ===================================================

    const features =
      Array.isArray(intent.features)
        ? intent.features
        : [];


    for (
      const feature of features
    ) {

      if (
        this.productMatchesFeature(
          product,
          feature
        )
      ) {

        score += 15;

        reasons.push(
          `Good for ${feature}`
        );

      } else {

        score -= 3;

      }

    }


    // ===================================================
    // RATING
    // ===================================================

    const rating =
      Number(product.rating || 0);


    if (rating >= 4.7) {

      score += 15;

      reasons.push(
        `Excellent rating (${rating}/5)`
      );

    } else if (rating >= 4.5) {

      score += 12;

      reasons.push(
        `Highly rated (${rating}/5)`
      );

    } else if (rating >= 4.2) {

      score += 8;

      reasons.push(
        `Good rating (${rating}/5)`
      );

    } else {

      score += 3;

    }


    // ===================================================
    // DELIVERY
    // ===================================================

    if (
      intent.delivery_pref !== null &&
      intent.delivery_pref !== undefined
    ) {

      const deliveryDays =
        Number(product.deliveryDays || 999);


      if (
        deliveryDays <=
        Number(intent.delivery_pref)
      ) {

        score += 15;

        reasons.push(
          `Delivery in ${deliveryDays} days`
        );

      } else {

        score -= 25;

        reasons.push(
          `Delivery takes ${deliveryDays} days`
        );

      }

    }


    // ===================================================
    // PRICE TREND
    // ===================================================

    const history =
      Array.isArray(product.priceHistory)
        ? product.priceHistory
        : [];


    let priceTrend =
      "stable";


    if (
      history.length >= 2
    ) {

      const previous =
        Number(
          history[history.length - 2]
        );

      const current =
        Number(
          history[history.length - 1]
        );


      if (
        current < previous
      ) {

        priceTrend =
          "falling";

      } else if (
        current > previous
      ) {

        priceTrend =
          "rising";

      }

    }


    // ===================================================
    // PRICE TREND SCORE
    // ===================================================

    if (
      priceTrend === "rising"
    ) {

      score += 3;

      reasons.push(
        "Price is currently rising"
      );

    } else if (
      priceTrend === "stable"
    ) {

      score += 2;

      reasons.push(
        "Price is stable"
      );

    }


    // ===================================================
    // RETURN SCORE
    // ===================================================

    return {

      score,

      reasons,

      priceTrend

    };

  }


  // =====================================================
  // MAIN RECOMMENDATION
  // =====================================================

  async execute(intent) {

    // ===================================================
    // VALIDATE INTENT
    // ===================================================

    if (!intent) {

      throw new Error(
        "Shopping intent is required."
      );

    }


    // ===================================================
    // GET PRODUCTS FROM REPOSITORY
    // ===================================================

    let products =
      await this.productRepository.findAll();


    // Safety check

    if (!Array.isArray(products)) {

      products = [];

    }


    // ===================================================
    // HARD FILTER — CATEGORY
    // ===================================================

    if (
      intent.category
    ) {

      const requestedCategory =
        this.normalize(
          intent.category
        );


      products =
        products.filter(
          product => {

            const category =
              this.normalize(
                product.category
              );


            // If product has no category,
            // don't remove it unnecessarily.

            if (!category) {
              return true;
            }


            return (
              category ===
              requestedCategory
            );

          }
        );

    }


    // ===================================================
    // HARD FILTER — BUDGET
    // ===================================================

    if (
      intent.budget !== null &&
      intent.budget !== undefined
    ) {

      products =
        products.filter(
          product =>
            Number(product.price || 0) <=
            Number(intent.budget)
        );

    }


    // ===================================================
    // HARD FILTER — DELIVERY
    // ===================================================

    if (
      intent.delivery_pref !== null &&
      intent.delivery_pref !== undefined
    ) {

      products =
        products.filter(
          product =>
            Number(product.deliveryDays || 999) <=
            Number(intent.delivery_pref)
        );

    }


    // ===================================================
    // SCORE PRODUCTS
    // ===================================================

    const scoredProducts =
      products

        .map(
          product => {

            const result =
              this.calculateScore(
                product,
                intent
              );


            return {

              ...product,

              matchScore:
                result.score,

              priceTrend:
                result.priceTrend,

              reasons:
                result.reasons

            };

          }
        )

        .sort(
          (a, b) => {

            // Highest score first

            if (
              b.matchScore !==
              a.matchScore
            ) {

              return (
                b.matchScore -
                a.matchScore
              );

            }


            // If same score,
            // cheaper product first

            return (
              Number(a.price || 0) -
              Number(b.price || 0)
            );

          }
        );


    // ===================================================
    // NO MATCH
    // ===================================================

    if (
      scoredProducts.length === 0
    ) {

      return {

        decision: {

          action:
            "DON'T BUY",

          reason:
            "No laptop satisfies all of your hard requirements."

        },

        recommendation: {

          bestProduct:
            null,

          alternatives:
            []

        }

      };

    }


    // ===================================================
    // TOP 5 PRODUCTS
    // ===================================================

    const topProducts =
      scoredProducts.slice(
        0,
        5
      );


    const bestProduct =
      topProducts[0];


    // ===================================================
    // BUY / WAIT / DON'T BUY
    // ===================================================

    let action;

    let reason;


    // ---------------------------------------------------
    // BUY
    // ---------------------------------------------------

    if (
      bestProduct.matchScore >= 65 &&
      bestProduct.priceTrend !==
        "falling"
    ) {

      action =
        "BUY";

      reason =
        "This laptop matches your requirements well and the current price looks reasonable.";

    }


    // ---------------------------------------------------
    // WAIT — FALLING PRICE
    // ---------------------------------------------------

    else if (
      bestProduct.matchScore >= 50 &&
      bestProduct.priceTrend ===
        "falling"
    ) {

      action =
        "WAIT";

      reason =
        "This is a strong match, but its recent price trend is falling. Waiting may save money.";

    }


    // ---------------------------------------------------
    // WAIT — MODERATE MATCH
    // ---------------------------------------------------

    else if (
      bestProduct.matchScore >= 45
    ) {

      action =
        "WAIT";

      reason =
        "This laptop matches several of your requirements, but comparing the alternatives is recommended.";

    }


    // ---------------------------------------------------
    // DON'T BUY
    // ---------------------------------------------------

    else {

      action =
        "DON'T BUY";

      reason =
        "The available laptops do not strongly match all of your requirements.";

    }


    // ===================================================
    // FINAL RESPONSE
    // ===================================================

    return {

      decision: {

        action,

        reason

      },

      recommendation: {

        bestProduct,

        alternatives:
          topProducts.slice(1)

      }

    };

  }

}


module.exports =
  RecommendProduct;