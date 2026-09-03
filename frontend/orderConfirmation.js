/* =========================================================
   AI SHOPPING AGENT — ORDER CONFIRMATION
   ========================================================= */

(function () {
  "use strict";

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Number(value) || 0);
  }

  function createOrderConfirmation() {
    const existing = document.querySelector(
      ".order-confirmation-overlay"
    );

    if (existing) return existing;

    const overlay = document.createElement("div");

    overlay.className =
      "order-confirmation-overlay";

    overlay.innerHTML = `
      <div
        class="order-confirmation-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Order confirmation"
      >

        <div class="order-confirmation-icon">
          ✓
        </div>

        <span class="order-confirmation-eyebrow">
          PAYMENT SUCCESSFUL
        </span>

        <h2>
          Order Placed Successfully
        </h2>

        <p class="order-confirmation-subtitle">
          Your Razorpay test payment has been
          verified successfully.
        </p>

        <div class="order-confirmation-product">

          <div class="order-confirmation-product-icon">
            💻
          </div>

          <div>
            <strong id="confirmedProductName">
              Your Laptop
            </strong>

            <span id="confirmedProductPrice">
              ₹0
            </span>

            <small
              id="confirmedProductPriceLabel"
              style="
                display:block;
                margin-top:3px;
                color:#94a3b8;
                font-size:11px;
              "
            >
              Laptop price
            </small>
          </div>

        </div>

        <div class="order-confirmation-details">

          <div>
            <span>Order ID</span>
            <strong id="confirmedOrderId">
              —
            </strong>
          </div>

          <div>
            <span>Payment ID</span>
            <strong id="confirmedPaymentId">
              —
            </strong>
          </div>

          <div>
            <span>Amount Paid</span>
            <strong id="confirmedAmount">
              ₹0
            </strong>
          </div>

          <div>
            <span>Estimated Delivery</span>
            <strong id="confirmedDelivery">
              3–5 business days
            </strong>
          </div>

        </div>

        <div
          class="order-confirmation-test-payment"
          style="
            margin-bottom:18px;
            padding:14px 16px;
            border-radius:16px;
            background:#f5f3ff;
            border:1px solid #ddd6fe;
            text-align:left;
          "
        >

          <div
            style="
              display:flex;
              align-items:center;
              justify-content:space-between;
              gap:12px;
              margin-bottom:7px;
            "
          >
            <span
              style="
                color:#6d28d9;
                font-size:11px;
                font-weight:800;
                letter-spacing:.08em;
              "
            >
              TEST MODE PAYMENT
            </span>

            <strong
              id="confirmedTestAmount"
              style="
                color:#4c1d95;
                font-size:14px;
              "
            >
              ₹999
            </strong>
          </div>

          <p
            style="
              margin:0;
              color:#64748b;
              font-size:12px;
              line-height:1.5;
            "
          >
            This is a simulated Razorpay Test Mode
            transaction. The laptop price shown above
            remains the actual shopping price.
          </p>

        </div>

        <div class="order-confirmation-note">

          <span>🔒</span>

          <p>
            Payment verified securely through
            Razorpay Test Mode.
          </p>

        </div>

        <button
          type="button"
          id="orderConfirmationDone"
          class="order-confirmation-done"
        >
          Done
        </button>

      </div>
    `;

    document.body.appendChild(overlay);

    overlay
      .querySelector(
        "#orderConfirmationDone"
      )
      .addEventListener(
        "click",
        closeOrderConfirmation
      );

    return overlay;
  }

  function showOrderConfirmation(data = {}) {
    const overlay =
      createOrderConfirmation();

    const product =
      data.product || {};

    /*
     * Actual laptop price.
     *
     * This is intentionally separate from
     * the Razorpay Test Mode transaction.
     */
    const actualProductPrice =
      Number(
        data.actualProductPrice
      ) ||
      Number(
        product.price
      ) ||
      0;

    /*
     * Actual Razorpay transaction amount.
     *
     * For our current Test Mode demo this
     * should be ₹999.
     */
    const testPaymentAmount =
      Number(
        data.amount
      ) ||
      999;

    overlay.querySelector(
      "#confirmedProductName"
    ).textContent =
      product.name ||
      "Your Laptop";

    overlay.querySelector(
      "#confirmedProductPrice"
    ).textContent =
      formatCurrency(
        actualProductPrice
      );

    overlay.querySelector(
      "#confirmedOrderId"
    ).textContent =
      data.orderId ||
      "—";

    overlay.querySelector(
      "#confirmedPaymentId"
    ).textContent =
      data.paymentId ||
      "—";

    overlay.querySelector(
      "#confirmedAmount"
    ).textContent =
      formatCurrency(
        testPaymentAmount
      );

    overlay.querySelector(
      "#confirmedTestAmount"
    ).textContent =
      formatCurrency(
        testPaymentAmount
      );

    overlay.querySelector(
      "#confirmedDelivery"
    ).textContent =
      data.delivery ||
      "3–5 business days";

    requestAnimationFrame(() => {
      overlay.classList.add(
        "show"
      );
    });

    document.body.classList.add(
      "order-confirmation-open"
    );

    /*
     * Clear cart ONLY after the backend
     * has successfully verified payment.
     */
    if (
      typeof window.clearCart ===
      "function"
    ) {
      window.clearCart();
    }
  }

  function closeOrderConfirmation() {

    const overlay =
      document.querySelector(
        ".order-confirmation-overlay"
      );

    if (!overlay) return;

    overlay.classList.remove(
      "show"
    );

    document.body.classList.remove(
      "order-confirmation-open"
    );
  }

  document.addEventListener(
    "keydown",
    event => {

      if (
        event.key === "Escape"
      ) {
        closeOrderConfirmation();
      }

    }
  );

  window.showOrderConfirmation =
    showOrderConfirmation;

  window.closeOrderConfirmation =
    closeOrderConfirmation;

})();