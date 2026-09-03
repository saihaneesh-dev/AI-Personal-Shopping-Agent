/* =========================================================
   AI SHOPPING AGENT — PAYMENT OPTIMIZER
   ========================================================= */

(function () {
  "use strict";
const API_BASE =
  "https://ai-shopping-agent-api.onrender.com/api";
  /*
   * Razorpay Test Mode amount.
   *
   * IMPORTANT:
   * The actual laptop price remains unchanged.
   * Razorpay receives only ₹999 for the demo transaction.
   */
  const RAZORPAY_TEST_AMOUNT = 999;


  /* =========================================================
     BASIC HELPERS
     ========================================================= */

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Number(value) || 0);
  }


  function getToken() {
    return localStorage.getItem(
      "shoppingAgentToken"
    );
  }


  function normalizeProduct(product) {

    if (!product || typeof product !== "object") {
      return null;
    }

    const price =
      Number(
        product.price ??
        product.productPrice ??
        product.amount ??
        product.total
      );

    if (
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return null;
    }

    return {
      ...product,

      price: price,

      name:
        product.name ||
        product.productName ||
        "Your Laptop"
    };
  }


  /* =========================================================
     FIND THE PRODUCT
     =========================================================
     
     We intentionally check several places.

     The payment flow may be opened from:
     
     Product → Cart
     Cart → Checkout
     Checkout → Spending Guard
     Spending Guard → Payment Optimizer

     Therefore selectedProduct is not always guaranteed.
     ========================================================= */

  function resolvePurchase() {

    let product = null;


    /* -------------------------------------------------------
       1. appState.selectedProduct
       ------------------------------------------------------- */

    if (
      window.appState &&
      window.appState.selectedProduct
    ) {

      product =
        normalizeProduct(
          window.appState.selectedProduct
        );

      if (product) {
        console.log(
          "✅ Payment product found from appState.selectedProduct:",
          product
        );

        return product;
      }
    }


    /* -------------------------------------------------------
       2. Common global product variables
       ------------------------------------------------------- */

    const possibleGlobals = [

      window.selectedProduct,

      window.currentProduct,

      window.activeProduct,

      window.checkoutProduct,

      window.cartProduct

    ];


    for (
      const candidate
      of possibleGlobals
    ) {

      product =
        normalizeProduct(
          candidate
        );

      if (product) {

        console.log(
          "✅ Payment product found from global product:",
          product
        );

        return product;

      }

    }


    /* -------------------------------------------------------
       3. Cart stored inside appState
       ------------------------------------------------------- */

    if (
      window.appState
    ) {

      const possibleCarts = [

        window.appState.cart,

        window.appState.cartItems,

        window.appState.items

      ];


      for (
        const cart
        of possibleCarts
      ) {

        if (
          Array.isArray(cart) &&
          cart.length > 0
        ) {

          /*
           * Usually the first cart item is the
           * selected laptop in this MVP.
           */

          const candidate =
            cart[0]?.product ||
            cart[0];

          product =
            normalizeProduct(
              candidate
            );

          if (product) {

            console.log(
              "✅ Payment product found from appState cart:",
              product
            );

            return product;

          }

        }

      }

    }


    /* -------------------------------------------------------
       4. Common cart globals
       ------------------------------------------------------- */

    const possibleCartGlobals = [

      window.cart,

      window.cartItems,

      window.shoppingCart,

      window.shoppingCartItems,

      window.cartProducts

    ];


    for (
      const cart
      of possibleCartGlobals
    ) {

      if (
        Array.isArray(cart) &&
        cart.length > 0
      ) {

        const candidate =
          cart[0]?.product ||
          cart[0];

        product =
          normalizeProduct(
            candidate
          );

        if (product) {

          console.log(
            "✅ Payment product found from cart:",
            product
          );

          return product;

        }

      }

    }


    /* -------------------------------------------------------
       5. LocalStorage cart
       ------------------------------------------------------- */

    const storageKeys = [

      "cart",

      "cartItems",

      "shoppingCart",

      "shoppingCartItems",

      "aiShoppingCart",

      "shoppingAgentCart"

    ];


    for (
      const key
      of storageKeys
    ) {

      try {

        const raw =
          localStorage.getItem(
            key
          );

        if (!raw) {
          continue;
        }


        const parsed =
          JSON.parse(raw);


        const cart =
          Array.isArray(parsed)
            ? parsed
            : (
                parsed?.items ||
                parsed?.cart ||
                parsed?.products ||
                []
              );


        if (
          Array.isArray(cart) &&
          cart.length > 0
        ) {

          const candidate =
            cart[0]?.product ||
            cart[0];


          product =
            normalizeProduct(
              candidate
            );


          if (product) {

            console.log(
              `✅ Payment product found from localStorage "${key}":`,
              product
            );

            return product;

          }

        }

      } catch (error) {

        console.warn(
          `Could not read localStorage key "${key}".`
        );

      }

    }


    /* -------------------------------------------------------
       6. Checkout details may contain product information
       ------------------------------------------------------- */

    if (
      window.checkoutDetails
    ) {

      product =
        normalizeProduct(
          window.checkoutDetails.product
        );

      if (product) {

        console.log(
          "✅ Payment product found from checkoutDetails:",
          product
        );

        return product;

      }

    }


    /* -------------------------------------------------------
       7. Read product information from visible page
       -------------------------------------------------------
       
       This is our final fallback.

       The cart/recommendation UI already contains the
       product name and price, so we can safely use it
       for this demo if the JavaScript cart object is not
       exposed globally.
       ------------------------------------------------------- */

    const visiblePrice =
      findVisibleProductPrice();


    const visibleName =
      findVisibleProductName();


    if (
      visiblePrice &&
      visiblePrice > 0
    ) {

      product = {

        name:
          visibleName ||
          "Selected Laptop",

        price:
          visiblePrice,

        deliveryDays:
          3

      };


      console.log(
        "✅ Payment product recovered from visible UI:",
        product
      );


      return product;

    }


    return null;

  }


  /* =========================================================
     FIND VISIBLE PRODUCT PRICE
     ========================================================= */

  function findVisibleProductPrice() {

    /*
     * First try product/card price elements.
     */

    const selectors = [

      ".product-price",

      ".recommendation-price",

      ".price",

      "[data-price]",

      ".cart-item-price",

      ".cart-total",

      ".checkout-total",

      "#checkoutTotal"

    ];


    for (
      const selector
      of selectors
    ) {

      const elements =
        document.querySelectorAll(
          selector
        );


      for (
        const element
        of elements
      ) {

        const raw =
          element.dataset.price ||
          element.textContent ||
          "";


        const price =
          parsePrice(
            raw
          );


        /*
         * Do not accidentally use ₹999 from
         * another test/payment UI.
         */

        if (
          price > 10000
        ) {

          return price;

        }

      }

    }


    /*
     * Generic fallback:
     * look for visible ₹ values above ₹10,000.
     */

    const allElements =
      document.querySelectorAll(
        "body *"
      );


    const candidates = [];


    allElements.forEach(
      element => {

        if (
          element.children.length > 0
        ) {
          return;
        }


        const text =
          element.textContent ||
          "";


        if (
          !text.includes("₹")
        ) {
          return;
        }


        const price =
          parsePrice(
            text
          );


        if (
          price > 10000
        ) {

          candidates.push({
            element,
            price
          });

        }

      }
    );


    /*
     * Prefer the largest likely laptop price.
     */

    if (
      candidates.length > 0
    ) {

      candidates.sort(
        (a, b) =>
          b.price - a.price
      );


      return candidates[0].price;

    }


    return 0;

  }


  /* =========================================================
     FIND VISIBLE PRODUCT NAME
     ========================================================= */

  function findVisibleProductName() {

    const selectors = [

      ".product-name",

      ".recommendation-name",

      ".cart-item-name",

      ".checkout-product-name",

      ".product-card h3",

      ".product-card h2"

    ];


    for (
      const selector
      of selectors
    ) {

      const element =
        document.querySelector(
          selector
        );


      if (
        element &&
        element.textContent.trim()
      ) {

        return element.textContent.trim();

      }

    }


    /*
     * Known laptop card structure fallback.
     */

    const headings =
      document.querySelectorAll(
        "h2, h3, h4"
      );


    for (
      const heading
      of headings
    ) {

      const text =
        heading.textContent.trim();


      if (
        text &&
        !text.includes("Best") &&
        !text.includes("Recommendation") &&
        !text.includes("Payment") &&
        !text.includes("Shopping")
      ) {

        return text;

      }

    }


    return "Selected Laptop";

  }


  /* =========================================================
     PARSE PRICE
     ========================================================= */

  function parsePrice(value) {

    if (
      value === null ||
      value === undefined
    ) {
      return 0;
    }


    const cleaned =
      String(value)
        .replace(/,/g, "")
        .replace(/[^\d.]/g, "");


    const number =
      Number(cleaned);


    return Number.isFinite(number)
      ? number
      : 0;

  }


  /* =========================================================
     DELIVERY TEXT
     ========================================================= */

  function getDeliveryText(
    product
  ) {

    const days =
      Number(
        product?.deliveryDays
      );


    if (
      !Number.isFinite(days)
    ) {

      return "3–5 business days";

    }


    if (
      days === 1
    ) {

      return "1–2 business days";

    }


    if (
      days === 2
    ) {

      return "2–3 business days";

    }


    return `${days} business days`;

  }


  /* =========================================================
     CREATE PAYMENT OPTIMIZER
     ========================================================= */

  function createPaymentOptimizer() {

    const existing =
      document.querySelector(
        ".payment-optimizer-overlay"
      );


    if (existing) {
      return existing;
    }


    const overlay =
      document.createElement(
        "div"
      );


    overlay.className =
      "payment-optimizer-overlay";


    overlay.innerHTML = `

      <div
        class="payment-optimizer-panel"
        role="dialog"
        aria-modal="true"
        aria-label="AI Payment Optimizer"
      >

        <div class="payment-optimizer-header">

          <div>

            <span class="payment-optimizer-eyebrow">
              AI PAYMENT OPTIMIZER
            </span>

            <h2>
              Choose how to pay
            </h2>

            <p>
              We've analyzed the available payment
              methods for your purchase.
            </p>

          </div>

          <button
            type="button"
            class="payment-optimizer-close"
            id="paymentOptimizerClose"
            aria-label="Close"
          >
            ×
          </button>

        </div>


        <div class="payment-optimizer-recommendation">

          <div class="payment-optimizer-recommendation-icon">
            ✦
          </div>

          <div>

            <span>
              AI RECOMMENDATION
            </span>

            <strong id="paymentOptimizerRecommendation">
              Razorpay Checkout
            </strong>

            <p id="paymentOptimizerRecommendationText">
              Secure checkout with multiple payment
              options available.
            </p>

          </div>

        </div>


        <div class="payment-optimizer-methods">


          <button
            type="button"
            class="payment-optimizer-method selected"
            data-method="UPI"
          >

            <div class="payment-method-left">

              <div class="payment-method-icon">
                UPI
              </div>

              <div>

                <strong>
                  UPI
                </strong>

                <span>
                  Instant payment · Secure
                </span>

              </div>

            </div>


            <div class="payment-method-right">

              <span class="payment-method-badge">
                Recommended
              </span>

              <span class="payment-method-radio"></span>

            </div>

          </button>


          <button
            type="button"
            class="payment-optimizer-method"
            data-method="Card"
          >

            <div class="payment-method-left">

              <div class="payment-method-icon">
                CARD
              </div>

              <div>

                <strong>
                  Credit / Debit Card
                </strong>

                <span>
                  1–2% offers may be available
                </span>

              </div>

            </div>


            <div class="payment-method-right">

              <span class="payment-method-radio"></span>

            </div>

          </button>


          <button
            type="button"
            class="payment-optimizer-method"
            data-method="Netbanking"
          >

            <div class="payment-method-left">

              <div class="payment-method-icon">
                BANK
              </div>

              <div>

                <strong>
                  Netbanking
                </strong>

                <span>
                  Pay directly from your bank
                </span>

              </div>

            </div>


            <div class="payment-method-right">

              <span class="payment-method-radio"></span>

            </div>

          </button>


        </div>


        <div class="payment-optimizer-benefit">

          <div class="payment-benefit-icon">
            ✓
          </div>

          <div>

            <strong>
              Smart payment protection
            </strong>

            <p>
              Your payment will be processed securely
              through Razorpay Test Mode.
            </p>

          </div>

        </div>


        <div class="payment-optimizer-test-note">

          <span>
            TEST MODE
          </span>

          <p>
            Razorpay will process a ₹999 simulated
            transaction for this demo. Your actual
            laptop price remains unchanged.
          </p>

        </div>


        <div class="payment-optimizer-summary">

          <div>

            <span>
              Laptop Price
            </span>

            <strong id="paymentOptimizerProductPrice">
              ₹0
            </strong>

          </div>


          <div>

            <span>
              Razorpay Test Charge
            </span>

            <strong id="paymentOptimizerTotal">
              ₹999
            </strong>

          </div>

        </div>


        <div class="payment-optimizer-footer">

          <button
            type="button"
            id="paymentOptimizerBack"
            class="payment-optimizer-back"
          >
            Back
          </button>


          <button
            type="button"
            id="paymentOptimizerPay"
            class="payment-optimizer-pay"
          >
            Approve & Pay
          </button>

        </div>

      </div>

    `;


    document.body.appendChild(
      overlay
    );


    setupPaymentOptimizerEvents(
      overlay
    );


    return overlay;

  }


  /* =========================================================
     EVENTS
     ========================================================= */

  function setupPaymentOptimizerEvents(
    overlay
  ) {

    const methods =
      overlay.querySelectorAll(
        ".payment-optimizer-method"
      );


    methods.forEach(
      method => {

        method.addEventListener(
          "click",
          function () {

            methods.forEach(
              item => {

                item.classList.remove(
                  "selected"
                );

              }
            );


            method.classList.add(
              "selected"
            );


            const selectedMethod =
              method.dataset.method;


            const recommendation =
              overlay.querySelector(
                "#paymentOptimizerRecommendation"
              );


            const recommendationText =
              overlay.querySelector(
                "#paymentOptimizerRecommendationText"
              );


            if (
              selectedMethod === "UPI"
            ) {

              recommendation.textContent =
                "Razorpay Checkout";

              recommendationText.textContent =
                "UPI is recommended for a fast and secure payment.";

            } else if (
              selectedMethod === "Card"
            ) {

              recommendation.textContent =
                "Razorpay Card Checkout";

              recommendationText.textContent =
                "Credit or debit card payment through secure Razorpay Checkout.";

            } else {

              recommendation.textContent =
                "Razorpay Netbanking";

              recommendationText.textContent =
                "Pay directly through your bank using secure Razorpay Checkout.";

            }

          }
        );

      }
    );


    const closeButton =
      overlay.querySelector(
        "#paymentOptimizerClose"
      );


    if (closeButton) {

      closeButton.addEventListener(
        "click",
        closePaymentOptimizer
      );

    }


    const backButton =
      overlay.querySelector(
        "#paymentOptimizerBack"
      );


    if (backButton) {

      backButton.addEventListener(
        "click",
        closePaymentOptimizer
      );

    }


    const payButton =
      overlay.querySelector(
        "#paymentOptimizerPay"
      );


    if (payButton) {

      payButton.addEventListener(
        "click",
        handlePaymentApproval
      );

    }

  }


  /* =========================================================
     UPDATE PAYMENT DISPLAY
     ========================================================= */

  function updatePaymentOptimizer() {

    const overlay =
      document.querySelector(
        ".payment-optimizer-overlay"
      );


    if (!overlay) {
      return;
    }


    const product =
      resolvePurchase();


    const priceElement =
      overlay.querySelector(
        "#paymentOptimizerProductPrice"
      );


    const testAmountElement =
      overlay.querySelector(
        "#paymentOptimizerTotal"
      );


    if (priceElement) {

      priceElement.textContent =
        formatCurrency(
          product?.price || 0
        );

    }


    if (testAmountElement) {

      testAmountElement.textContent =
        formatCurrency(
          RAZORPAY_TEST_AMOUNT
        );

    }


    /*
     * Save the resolved product globally.
     *
     * This is important because the product can now
     * be passed through the rest of the payment flow.
     */

    if (product) {

      window.paymentProduct =
        product;

    }

  }


  /* =========================================================
     APPROVE & PAY
     ========================================================= */

  async function handlePaymentApproval() {

    console.log(
      "💳 Approve & Pay clicked."
    );


    const token =
      getToken();


    if (!token) {

      showPaymentError(
        "Please log in before making a payment."
      );

      return;

    }


    /*
     * Spending Guard approval.
     */

    if (
      window.spendingGuardApproved !==
      true
    ) {

      showPaymentError(
        "Please complete Spending Guard approval first."
      );

      return;

    }


    /*
     * Razorpay availability.
     */

    if (
      typeof window.Razorpay !==
      "function"
    ) {

      showPaymentError(
        "Razorpay Checkout is not available. Please refresh the page."
      );

      return;

    }


    /*
     * Resolve the actual laptop.
     */

    const product =
      resolvePurchase();


    if (!product) {

      showPaymentError(
        "Unable to find the laptop in your cart. Please go back and select the laptop again."
      );

      return;

    }


    const actualProductPrice =
      Number(
        product.price
      );


    if (
      !Number.isFinite(
        actualProductPrice
      ) ||
      actualProductPrice <= 0
    ) {

      showPaymentError(
        "The selected laptop price is invalid."
      );

      return;

    }


    /*
     * Keep resolved product globally.
     */

    window.paymentProduct =
      product;


    const payButton =
      document.querySelector(
        "#paymentOptimizerPay"
      );


    if (payButton) {

      payButton.disabled =
        true;

      payButton.textContent =
        "Creating Secure Checkout...";

    }


    try {

      /*
       * ₹999 only goes to Razorpay Test Mode.
       */

      const response =
        await fetch(
          `${API_BASE}/payment/create-order`,
          {

            method: "POST",

            headers: {

              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`

            },

            body: JSON.stringify({

              amount:
                RAZORPAY_TEST_AMOUNT,

              receipt:
                `shopping_test_${Date.now()}`

            })

          }
        );


      const data =
        await response.json();


      console.log(
        "🧾 Razorpay order response:",
        data
      );


      if (
        !response.ok ||
        !data.success ||
        !data.order
      ) {

        throw new Error(
          data.message ||
          "Unable to create Razorpay order."
        );

      }


      openRazorpayCheckout({

        order:
          data.order,

        keyId:
          data.keyId,

        product:
          product,

        actualProductPrice:
          actualProductPrice

      });


    } catch (error) {

      console.error(
        "❌ Payment initialization error:",
        error
      );


      showPaymentError(
        error.message ||
        "Unable to start payment."
      );


      resetPayButton();

    }

  }


  /* =========================================================
     OPEN RAZORPAY CHECKOUT
     ========================================================= */

  function openRazorpayCheckout({
    order,
    keyId,
    product,
    actualProductPrice
  }) {

    const selectedMethod =
      document.querySelector(
        ".payment-optimizer-method.selected"
      )?.dataset.method ||
      "UPI";


    const checkoutOptions = {

      key:
        keyId,

      amount:
        order.amount,

      currency:
        order.currency ||
        "INR",

      name:
        "AI Personal Shopping Agent",

      description:
        "AI Shopping Agent — Test Payment",

      order_id:
        order.id,


      prefill: {

        name:
          window.checkoutDetails?.name ||
          "Haneesh",

        contact:
          window.checkoutDetails?.phone ||
          "",

        email:
          window.checkoutDetails?.email ||
          ""

      },


      notes: {

        product:
          product.name,

        actualProductPrice:
          String(
            actualProductPrice
          ),

        selectedMethod:
          selectedMethod,

        testPayment:
          "true"

      },


      theme: {

        color:
          "#5b21b6"

      },


      handler:
        async function (
          paymentResponse
        ) {

          console.log(
            "💳 Razorpay payment response:",
            paymentResponse
          );


          await verifyRazorpayPayment({

            paymentResponse,

            product,

            actualProductPrice

          });

        },


      modal: {

        ondismiss:
          function () {

            console.log(
              "Razorpay checkout dismissed."
            );

            resetPayButton();

          }

      }

    };


    try {

      const razorpay =
        new window.Razorpay(
          checkoutOptions
        );


      razorpay.on(
        "payment.failed",
        function (
          response
        ) {

          console.error(
            "❌ Razorpay payment failed:",
            response
          );


          const description =
            response?.error?.description ||
            "Payment failed.";


          showPaymentError(
            description
          );


          resetPayButton();

        }
      );


      console.log(
        "🚀 Opening Razorpay Checkout..."
      );


      razorpay.open();


    } catch (error) {

      console.error(
        "❌ Razorpay Checkout error:",
        error
      );


      showPaymentError(
        "Unable to open Razorpay Checkout."
      );


      resetPayButton();

    }

  }


  /* =========================================================
     VERIFY PAYMENT
     ========================================================= */

  async function verifyRazorpayPayment({
    paymentResponse,
    product,
    actualProductPrice
  }) {

    const token =
      getToken();


    if (!token) {

      showPaymentError(
        "Your login session has expired."
      );

      return;

    }


    try {

      console.log(
        "🔐 Verifying payment with backend..."
      );


      const response =
        await fetch(
          `${API_BASE}/payment/verify`,
          {

            method: "POST",

            headers: {

              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`

            },

            body: JSON.stringify({

              razorpay_order_id:
                paymentResponse
                  .razorpay_order_id,

              razorpay_payment_id:
                paymentResponse
                  .razorpay_payment_id,

              razorpay_signature:
                paymentResponse
                  .razorpay_signature

            })

          }
        );


      const data =
        await response.json();


      console.log(
        "🔐 Payment verification response:",
        data
      );


      if (
        !response.ok ||
        !data.success ||
        data.verified !== true
      ) {

        throw new Error(
          data.message ||
          "Payment verification failed."
        );

      }


      console.log(
        "✅ Razorpay payment verified successfully."
      );


      /*
       * Mark payment as approved.
       */

      window.paymentApproved =
        true;


      window.paymentApprovalDetails = {

        product:
          product.name,

        actualProductPrice:
          actualProductPrice,

        testPaymentAmount:
          RAZORPAY_TEST_AMOUNT,

        orderId:
          paymentResponse
            .razorpay_order_id,

        paymentId:
          paymentResponse
            .razorpay_payment_id,

        verified:
          true

      };


      /*
       * Close optimizer.
       */

      closePaymentOptimizer();


      /*
       * Show final confirmation.
       */

      if (
        typeof window.showOrderConfirmation ===
        "function"
      ) {

        window.showOrderConfirmation({

          product:
            product,

          amount:
            RAZORPAY_TEST_AMOUNT,

          actualProductPrice:
            actualProductPrice,

          orderId:
            paymentResponse
              .razorpay_order_id,

          paymentId:
            paymentResponse
              .razorpay_payment_id,

          delivery:
            getDeliveryText(
              product
            )

        });

      } else {

        showPaymentSuccess(
          "Payment verified successfully!"
        );

      }

    } catch (error) {

      console.error(
        "❌ Razorpay verification error:",
        error
      );


      showPaymentError(
        error.message ||
        "Payment verification failed."
      );


      resetPayButton();

    }

  }


  /* =========================================================
     BUTTON RESET
     ========================================================= */

  function resetPayButton() {

    const payButton =
      document.querySelector(
        "#paymentOptimizerPay"
      );


    if (!payButton) {
      return;
    }


    payButton.disabled =
      false;


    payButton.textContent =
      "Approve & Pay";

  }


  /* =========================================================
     ERROR MESSAGE
     ========================================================= */

  function showPaymentError(
    message
  ) {

    console.error(
      "❌ Payment Error:",
      message
    );


    if (
      typeof window.showToast ===
      "function"
    ) {

      window.showToast(
        message,
        "error"
      );

      return;

    }


    alert(message);

  }


  /* =========================================================
     SUCCESS MESSAGE
     ========================================================= */

  function showPaymentSuccess(
    message
  ) {

    if (
      typeof window.showToast ===
      "function"
    ) {

      window.showToast(
        message,
        "success"
      );

      return;

    }


    alert(message);

  }


  /* =========================================================
     OPEN PAYMENT OPTIMIZER
     ========================================================= */

  function openPaymentOptimizer() {

    const overlay =
      createPaymentOptimizer();


    updatePaymentOptimizer();


    requestAnimationFrame(
      function () {

        overlay.classList.add(
          "show"
        );

      }
    );


    document.body.classList.add(
      "payment-optimizer-open"
    );


    /*
     * Helpful debug information.
     */

    const product =
      resolvePurchase();


    console.log(
      "💰 Payment Optimizer product:",
      product
    );

  }


  /* =========================================================
     CLOSE PAYMENT OPTIMIZER
     ========================================================= */

  function closePaymentOptimizer() {

    const overlay =
      document.querySelector(
        ".payment-optimizer-overlay"
      );


    if (!overlay) {
      return;
    }


    overlay.classList.remove(
      "show"
    );


    document.body.classList.remove(
      "payment-optimizer-open"
    );


    resetPayButton();

  }


  /* =========================================================
     ESCAPE KEY
     ========================================================= */

  document.addEventListener(
    "keydown",
    function (event) {

      if (
        event.key === "Escape"
      ) {

        closePaymentOptimizer();

      }

    }
  );


  /* =========================================================
     PUBLIC API
     ========================================================= */

  window.openPaymentOptimizer =
    openPaymentOptimizer;


  window.closePaymentOptimizer =
    closePaymentOptimizer;


  window.paymentOptimizerTestAmount =
    RAZORPAY_TEST_AMOUNT;


})();