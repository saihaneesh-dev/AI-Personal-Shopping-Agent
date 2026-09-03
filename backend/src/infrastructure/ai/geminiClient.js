const { GoogleGenAI } = require("@google/genai");

class GeminiClient {

  constructor() {

    if (!process.env.GEMINI_API_KEY) {
      throw new Error(
        "GEMINI_API_KEY is not configured in .env"
      );
    }

    this.ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

  }


  // ============================================
  // SEND REQUEST TO GEMINI
  // ============================================

  async generateJSON(prompt) {

    const response =
      await this.ai.models.generateContent({

        model: "gemini-3.5-flash",

        contents: prompt,

        config: {

          responseMimeType:
            "application/json"

        }

      });


    return JSON.parse(
      response.text
    );

  }

}

module.exports = GeminiClient;