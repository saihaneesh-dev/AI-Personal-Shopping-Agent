class ExtractIntent {

  constructor(geminiClient) {
    this.geminiClient = geminiClient;
  }


  // ============================================
  // EXTRACT SHOPPING INTENT
  // ============================================

  async execute(message) {

    if (
      !message ||
      typeof message !== "string"
    ) {
      throw new Error(
        "Shopping message is required."
      );
    }


    const prompt = `

You are an AI shopping assistant for a laptop shopping website.

Understand the user's shopping request.

Return ONLY valid JSON.

Rules:

1. category must always be "laptop".

2. budget:
   - maximum amount the user wants to spend
   - "70k" = 70000
   - "70,000" = 70000
   - "1 lakh" = 100000
   - if no budget is mentioned, use null

3. features:
   Include ONLY requirements actually mentioned by the user.

Possible values:

coding
gaming
video-editing
student
office
business
travel
good battery
long battery
lightweight
OLED
high refresh rate
large storage

4. delivery_pref:
   - maximum number of days
   - "within 2 days" = 2
   - "tomorrow" = 1
   - if not mentioned, use null

User request:

${message}

`;


    const intent =
      await this.geminiClient.generateJSON(
        prompt
      );


    return intent;
  }

}

module.exports = ExtractIntent;
