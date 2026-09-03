// =========================================================
// AI SHOPPING AGENT — RECOMMENDATION CONTROLLER
// =========================================================

class RecommendController {

  constructor(recommendProduct) {

    this.recommendProduct =
      recommendProduct;

  }


  // =======================================================
  // NORMALIZE TEXT
  // =======================================================

  normalize(value) {

    return String(value || "")
      .trim()
      .toLowerCase();

  }


  // =======================================================
  // PARSE MONEY
  // =======================================================

  parseBudget(message) {

    const text =
      this.normalize(message);


    // -----------------------------------------------------
    // 70k / 70 k / 70K
    // -----------------------------------------------------

    const kMatch =
      text.match(
        /(?:under|below|less than|upto|up to|max(?:imum)?|budget(?: of)?)?\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*k\b/i
      );


    if (kMatch) {

      return Math.round(
        Number(kMatch[1]) * 1000
      );

    }


    // -----------------------------------------------------
    // ₹70,000 / 70000 / Rs 70000
    // -----------------------------------------------------

    const normalMatch =
      text.match(
        /(?:under|below|less than|upto|up to|max(?:imum)?|budget(?: of)?)?\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*(?:\.\d+)?)/
      );


    if (normalMatch) {

      const value =
        Number(
          String(normalMatch[1])
            .replace(/,/g, "")
        );


      // Avoid accidentally treating small numbers
      // such as "2 days" as a budget.
      if (value >= 5000) {

        return Math.round(value);

      }

    }


    return null;

  }


  // =======================================================
  // PARSE DELIVERY
  // =======================================================

  parseDelivery(message) {

    const text =
      this.normalize(message);


    const match =
      text.match(
        /(?:within|in|under|before)\s*(\d+)\s*(?:day|days|d)\b/i
      );


    if (match) {

      return Number(match[1]);

    }


    // Example:
    // "delivery 2 days"

    const deliveryMatch =
      text.match(
        /delivery(?:\s+by|\s+within|\s+in)?\s*(\d+)\s*(?:day|days|d)\b/i
      );


    if (deliveryMatch) {

      return Number(
        deliveryMatch[1]
      );

    }


    // Tomorrow

    if (
      text.includes("tomorrow")
    ) {

      return 1;

    }


    return null;

  }


  // =======================================================
  // PARSE CATEGORY
  // =======================================================

  parseCategory(message) {

    const text =
      this.normalize(message);


    if (
      text.includes("laptop") ||
      text.includes("notebook")
    ) {

      return "laptop";

    }


    return "laptop";

  }


  // =======================================================
  // PARSE FEATURES
  // =======================================================

  parseFeatures(message) {

    const text =
      this.normalize(message);


    const features = [];


    // -----------------------------------------------------
    // CODING
    // -----------------------------------------------------

    if (
      text.includes("coding") ||
      text.includes("programming") ||
      text.includes("developer") ||
      text.includes("development")
    ) {

      features.push(
        "coding"
      );

    }


    // -----------------------------------------------------
    // GAMING
    // -----------------------------------------------------

    if (
      text.includes("gaming") ||
      text.includes("game") ||
      text.includes("gamer")
    ) {

      features.push(
        "gaming"
      );

    }


    // -----------------------------------------------------
    // VIDEO EDITING
    // -----------------------------------------------------

    if (
      text.includes("video editing") ||
      text.includes("video editor") ||
      text.includes("editing")
    ) {

      features.push(
        "video editing"
      );

    }


    // -----------------------------------------------------
    // 3D
    // -----------------------------------------------------

    if (
      text.includes("3d") ||
      text.includes("3-d")
    ) {

      features.push(
        "3d work"
      );

    }


    // -----------------------------------------------------
    // STUDENT
    // -----------------------------------------------------

    if (
      text.includes("student") ||
      text.includes("college") ||
      text.includes("university")
    ) {

      features.push(
        "student"
      );

    }


    // -----------------------------------------------------
    // OFFICE
    // -----------------------------------------------------

    if (
      text.includes("office") ||
      text.includes("work from home") ||
      text.includes("business")
    ) {

      features.push(
        "office"
      );

    }


    // -----------------------------------------------------
    // GOOD BATTERY
    // -----------------------------------------------------

    if (
      text.includes("good battery") ||
      text.includes("long battery") ||
      text.includes("better battery") ||
      text.includes("battery life") ||
      text.includes("long lasting battery")
    ) {

      features.push(
        "good battery"
      );

    }


    // -----------------------------------------------------
    // LIGHTWEIGHT
    // -----------------------------------------------------

    if (
      text.includes("lightweight") ||
      text.includes("light weight") ||
      text.includes("portable")
    ) {

      features.push(
        "lightweight"
      );

    }


    // -----------------------------------------------------
    // OLED
    // -----------------------------------------------------

    if (
      text.includes("oled")
    ) {

      features.push(
        "oled"
      );

    }


    // -----------------------------------------------------
    // LARGE STORAGE
    // -----------------------------------------------------

    if (
      text.includes("1tb") ||
      text.includes("1 tb") ||
      text.includes("large storage") ||
      text.includes("more storage")
    ) {

      features.push(
        "large storage"
      );

    }


    // -----------------------------------------------------
    // HIGH REFRESH RATE
    // -----------------------------------------------------

    if (
      text.includes("144hz") ||
      text.includes("144 hz") ||
      text.includes("165hz") ||
      text.includes("165 hz") ||
      text.includes("high refresh")
    ) {

      features.push(
        "high refresh rate"
      );

    }


    return [
      ...new Set(features)
    ];

  }


  // =======================================================
  // BUILD INTENT
  // =======================================================

  buildIntent(message) {

    const budget =
      this.parseBudget(
        message
      );


    const delivery =
      this.parseDelivery(
        message
      );


    const category =
      this.parseCategory(
        message
      );


    const features =
      this.parseFeatures(
        message
      );


    return {

      category,

      budget,

      features,

      delivery_pref:
        delivery

    };

  }


  // =======================================================
  // RECOMMEND
  // =======================================================

  recommend =
    async (
      req,
      res
    ) => {

      try {

        // =================================================
        // GET REQUEST DATA
        // =================================================

        const {
          message,
          intent: suppliedIntent
        } =
          req.body;


        // =================================================
        // VALIDATION
        // =================================================

        if (
          !message &&
          !suppliedIntent
        ) {

          return res
            .status(400)
            .json({

              success: false,

              message:
                "Please tell me what you want to buy."

            });

        }


        // =================================================
        // CREATE / USE INTENT
        // =================================================

        let intent;


        if (
          suppliedIntent &&
          typeof suppliedIntent === "object"
        ) {

          intent =
            suppliedIntent;

        } else {

          intent =
            this.buildIntent(
              message
            );

        }


        console.log(
          "🧠 Parsed shopping intent:",
          intent
        );


        // =================================================
        // EXECUTE USE CASE
        // =================================================

        const result =
          await this.recommendProduct.execute(
            intent
          );


        // =================================================
        // RESPONSE
        // =================================================

        return res.json({

          success: true,

          intent,

          ...result

        });

      } catch (error) {

        console.error(
          "❌ Recommendation controller error:",
          error
        );


        return res
          .status(500)
          .json({

            success: false,

            message:
              "Failed to generate recommendation.",

            error:
              error.message

          });

      }

    };

}


module.exports =
  RecommendController;