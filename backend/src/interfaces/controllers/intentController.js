const GeminiClient = require(
  "../../infrastructure/ai/geminiClient"
);

const ExtractIntent = require(
  "../../application/usecases/extractIntent"
);


class IntentController {

  constructor() {

    const geminiClient =
      new GeminiClient();

    this.extractIntent =
      new ExtractIntent(
        geminiClient
      );

  }


  // ============================================
  // POST /api/intent
  // ============================================

  extract = async (req, res) => {

    try {

      const {
        message
      } = req.body;


      if (
        !message ||
        typeof message !== "string"
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Please provide a shopping request."

        });

      }


      const intent =
        await this.extractIntent.execute(
          message
        );


      res.json({

        success: true,

        intent

      });

    } catch (error) {

      console.error(
        "❌ Intent extraction error:",
        error
      );


      res.status(500).json({

        success: false,

        message:
          "Failed to understand shopping request.",

        error:
          error.message

      });

    }

  };

}


module.exports = IntentController;