const crypto = require("crypto");
const Razorpay = require("razorpay");


// =====================================================
// RAZORPAY CLIENT
// =====================================================

function getRazorpayClient() {

  const keyId =
    process.env.RAZORPAY_KEY_ID;

  const keySecret =
    process.env.RAZORPAY_KEY_SECRET;


  if (!keyId || !keySecret) {

    throw new Error(
      "Razorpay API keys are not configured."
    );

  }


  return new Razorpay({

    key_id: keyId,

    key_secret: keySecret

  });

}


// =====================================================
// PAYMENT CONTROLLER
// =====================================================

class PaymentController {


  // ===================================================
  // CREATE RAZORPAY ORDER
  // ===================================================

  createOrder = async (req, res) => {

    try {

      const {
        amount,
        receipt
      } = req.body;


      // -----------------------------------------------
      // VALIDATE AMOUNT
      // -----------------------------------------------

      const numericAmount =
        Number(amount);


      if (
        !Number.isFinite(numericAmount) ||
        numericAmount <= 0
      ) {

        return res.status(400).json({

          success: false,

          message:
            "A valid payment amount is required."

        });

      }


      // -----------------------------------------------
      // CONVERT RUPEES → PAISE
      // -----------------------------------------------

      const amountInPaise =
        Math.round(
          numericAmount * 100
        );


      if (amountInPaise <= 0) {

        return res.status(400).json({

          success: false,

          message:
            "Invalid payment amount."

        });

      }


      // -----------------------------------------------
      // GET RAZORPAY CLIENT
      // -----------------------------------------------

      const razorpay =
        getRazorpayClient();


      // -----------------------------------------------
      // CREATE ORDER
      // -----------------------------------------------

      const order =
        await razorpay.orders.create({

          amount:
            amountInPaise,

          currency:
            "INR",

          receipt:
            receipt ||
            `shopping_${Date.now()}`,

          notes: {

            userId:
              String(
                req.user?.id ||
                req.user?._id ||
                "unknown"
              ),

            source:
              "AI Personal Shopping Agent"

          }

        });


      console.log(
        "🧾 Razorpay order created:",
        order.id
      );


      // -----------------------------------------------
      // RETURN SAFE DATA TO FRONTEND
      // -----------------------------------------------

      return res.status(200).json({

        success: true,

        message:
          "Razorpay order created successfully.",

        order: {

          id:
            order.id,

          amount:
            order.amount,

          currency:
            order.currency,

          receipt:
            order.receipt

        },

        keyId:
          process.env.RAZORPAY_KEY_ID

      });


    } catch (error) {

      console.error(
        "❌ Razorpay order creation error:",
        error.message
      );


      return res.status(500).json({

        success: false,

        message:
          "Unable to create Razorpay order."

      });

    }

  };


  // ===================================================
  // VERIFY RAZORPAY PAYMENT
  // ===================================================

  verifyPayment = async (req, res) => {

    try {

      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      } = req.body;


      // -----------------------------------------------
      // VALIDATE PAYMENT RESPONSE
      // -----------------------------------------------

      if (
        !razorpay_order_id ||
        !razorpay_payment_id ||
        !razorpay_signature
      ) {

        return res.status(400).json({

          success: false,

          verified: false,

          message:
            "Incomplete Razorpay payment details."

        });

      }


      // -----------------------------------------------
      // GET RAZORPAY CLIENT
      // -----------------------------------------------

      const razorpay =
        getRazorpayClient();


      // -----------------------------------------------
      // FETCH ORDER FROM RAZORPAY
      // -----------------------------------------------

      const serverOrder =
        await razorpay.orders.fetch(
          razorpay_order_id
        );


      if (!serverOrder || !serverOrder.id) {

        return res.status(400).json({

          success: false,

          verified: false,

          message:
            "Razorpay order could not be found."

        });

      }


      // -----------------------------------------------
      // SERVER-SIDE SECRET
      // -----------------------------------------------

      const secret =
        process.env.RAZORPAY_KEY_SECRET;


      if (!secret) {

        console.error(
          "❌ RAZORPAY_KEY_SECRET is not configured."
        );


        return res.status(500).json({

          success: false,

          verified: false,

          message:
            "Payment verification configuration error."

        });

      }


      // -----------------------------------------------
      // GENERATE SIGNATURE
      // -----------------------------------------------

      const generatedSignature =
        crypto
          .createHmac(
            "sha256",
            secret
          )
          .update(
            `${serverOrder.id}|${razorpay_payment_id}`
          )
          .digest("hex");


      // -----------------------------------------------
      // SAFE SIGNATURE COMPARISON
      // -----------------------------------------------

      const generatedBuffer =
        Buffer.from(
          generatedSignature,
          "utf8"
        );

      const receivedBuffer =
        Buffer.from(
          razorpay_signature,
          "utf8"
        );


      const signatureValid =
        generatedBuffer.length ===
          receivedBuffer.length &&
        crypto.timingSafeEqual(
          generatedBuffer,
          receivedBuffer
        );


      if (!signatureValid) {

        console.error(
          "❌ Razorpay signature verification failed."
        );


        return res.status(400).json({

          success: false,

          verified: false,

          message:
            "Payment verification failed."

        });

      }


      // -----------------------------------------------
      // OPTIONAL AMOUNT SAFETY CHECK
      // -----------------------------------------------

      if (
        !Number.isFinite(
          Number(serverOrder.amount)
        ) ||
        Number(serverOrder.amount) <= 0
      ) {

        return res.status(400).json({

          success: false,

          verified: false,

          message:
            "Invalid Razorpay order amount."

        });

      }


      // -----------------------------------------------
      // PAYMENT VERIFIED
      // -----------------------------------------------

      console.log(
        "✅ Razorpay payment verified:",
        razorpay_payment_id
      );


      return res.status(200).json({

        success: true,

        verified: true,

        message:
          "Payment verified successfully.",

        payment: {

          orderId:
            serverOrder.id,

          paymentId:
            razorpay_payment_id,

          signature:
            razorpay_signature,

          amount:
            serverOrder.amount,

          currency:
            serverOrder.currency

        }

      });


    } catch (error) {

      console.error(
        "❌ Razorpay verification error:",
        error.message
      );


      return res.status(500).json({

        success: false,

        verified: false,

        message:
          "Unable to verify payment."

      });

    }

  };

}


module.exports =
  PaymentController;