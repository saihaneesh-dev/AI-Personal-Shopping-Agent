/* =========================================================
   AI SHOPPING AGENT — CHECKOUT DETAILS
   ========================================================= */

(function () {
  "use strict";


  /* =======================================================
     HELPERS
     ======================================================= */

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Number(value) || 0);
  }


  function escapeHTML(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }


  /* =======================================================
     GET CART
     ======================================================= */

  function getCart() {
    return typeof window.getCart === "function"
      ? window.getCart()
      : [];
  }


  /* =======================================================
     CREATE CHECKOUT
     ======================================================= */

  function createCheckout() {

    const existing =
      document.querySelector(".checkout-overlay");

    if (existing) {
      return existing;
    }


    const checkout =
      document.createElement("div");

    checkout.className =
      "checkout-overlay";


    checkout.innerHTML = `
      <div
        class="checkout-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Checkout"
      >

        <!-- HEADER -->

        <div class="checkout-header">

          <div>

            <span class="checkout-eyebrow">
              SECURE CHECKOUT
            </span>

            <h2>
              Checkout
            </h2>

            <p>
              Complete your delivery details before payment.
            </p>

          </div>


          <button
            type="button"
            class="checkout-close"
            aria-label="Close checkout"
          >
            ×
          </button>

        </div>


        <!-- CONTENT -->

        <div class="checkout-body">

          <!-- DELIVERY DETAILS -->

          <section class="checkout-section">

            <div class="checkout-section-heading">

              <div class="checkout-section-icon">
                📦
              </div>

              <div>

                <h3>
                  Delivery Details
                </h3>

                <p>
                  Where should we deliver your order?
                </p>

              </div>

            </div>


            <form
              id="checkoutForm"
              novalidate
            >

              <div class="checkout-form-grid">

                <!-- NAME -->

                <div class="checkout-field">

                  <label for="checkoutName">
                    Full Name
                  </label>

                  <input
                    id="checkoutName"
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    autocomplete="name"
                    required
                  >

                </div>


                <!-- PHONE -->

                <div class="checkout-field">

                  <label for="checkoutPhone">
                    Mobile Number
                  </label>

                  <input
                    id="checkoutPhone"
                    name="phone"
                    type="tel"
                    placeholder="10-digit mobile number"
                    autocomplete="tel"
                    maxlength="10"
                    required
                  >

                </div>


                <!-- ADDRESS -->

                <div class="checkout-field checkout-field-full">

                  <label for="checkoutAddress">
                    Address
                  </label>

                  <textarea
                    id="checkoutAddress"
                    name="address"
                    rows="3"
                    placeholder="House / Flat / Street / Area"
                    autocomplete="street-address"
                    required
                  ></textarea>

                </div>


                <!-- CITY -->

                <div class="checkout-field">

                  <label for="checkoutCity">
                    City
                  </label>

                  <input
                    id="checkoutCity"
                    name="city"
                    type="text"
                    placeholder="City"
                    autocomplete="address-level2"
                    required
                  >

                </div>


                <!-- STATE -->

                <div class="checkout-field">

                  <label for="checkoutState">
                    State
                  </label>

                  <input
                    id="checkoutState"
                    name="state"
                    type="text"
                    placeholder="State"
                    autocomplete="address-level1"
                    required
                  >

                </div>


                <!-- PINCODE -->

                <div class="checkout-field">

                  <label for="checkoutPincode">
                    Pincode
                  </label>

                  <input
                    id="checkoutPincode"
                    name="pincode"
                    type="text"
                    placeholder="6-digit pincode"
                    autocomplete="postal-code"
                    maxlength="6"
                    required
                  >

                </div>

              </div>

            </form>

          </section>


          <!-- DELIVERY -->

          <section class="checkout-section">

            <div class="checkout-section-heading">

              <div class="checkout-section-icon">
                🚚
              </div>

              <div>

                <h3>
                  Delivery
                </h3>

                <p>
                  Estimated delivery based on your selected product.
                </p>

              </div>

            </div>


            <div
              class="checkout-delivery-card"
              id="checkoutDelivery"
            >

              <div>

                <strong>
                  Standard Delivery
                </strong>

                <span>
                  Free delivery
                </span>

              </div>

              <strong id="checkoutDeliveryTime">
                Calculating...
              </strong>

            </div>

          </section>


          <!-- ORDER SUMMARY -->

          <section class="checkout-section">

            <div class="checkout-section-heading">

              <div class="checkout-section-icon">
                🧾
              </div>

              <div>

                <h3>
                  Order Summary
                </h3>

                <p>
                  Review your items before continuing.
                </p>

              </div>

            </div>


            <div
              class="checkout-order-items"
              id="checkoutOrderItems"
            ></div>


            <div class="checkout-total">

              <span>
                Total
              </span>

              <strong id="checkoutTotal">
                ₹0
              </strong>

            </div>

          </section>

        </div>


        <!-- FOOTER -->

        <div class="checkout-footer">

          <button
            type="button"
            class="checkout-back-button"
            id="checkoutBackButton"
          >
            ← Back to Cart
          </button>


          <button
            type="button"
            class="checkout-continue-button"
            id="checkoutContinueButton"
          >
            Continue
            <span>→</span>
          </button>

        </div>

      </div>
    `;


    document.body.appendChild(checkout);


    /* =====================================================
       CLOSE
       ===================================================== */

    checkout
      .querySelector(".checkout-close")
      .addEventListener(
        "click",
        closeCheckout
      );


    /* =====================================================
       OUTSIDE CLICK
       ===================================================== */

    checkout.addEventListener(
      "click",
      event => {

        if (
          event.target === checkout
        ) {
          closeCheckout();
        }

      }
    );


    /* =====================================================
       BACK TO CART
       ===================================================== */

    checkout
      .querySelector("#checkoutBackButton")
      .addEventListener(
        "click",
        () => {

          closeCheckout();

          if (
            typeof window.openCart ===
            "function"
          ) {

            window.openCart();

          }

        }
      );


    /* =====================================================
       CONTINUE → SPENDING GUARD
       ===================================================== */

    checkout
      .querySelector(
        "#checkoutContinueButton"
      )
      .addEventListener(
        "click",
        handleContinue
      );


    return checkout;
  }


  /* =======================================================
     UPDATE CHECKOUT
     ======================================================= */

  function updateCheckout() {

    const checkout =
      createCheckout();

    const cart =
      getCart();


    if (!cart.length) {
      return;
    }


    /* =====================================================
       ORDER ITEMS
       ===================================================== */

    const items =
      checkout.querySelector(
        "#checkoutOrderItems"
      );


    items.innerHTML =
      cart.map(product => {

        const price =
          Number(product?.price || 0);


        const visual =
          typeof getLaptopVisual ===
          "function"
            ? getLaptopVisual(product)
            : "";


        return `
          <div class="checkout-order-item">

            <div class="checkout-order-visual">
              ${visual}
            </div>


            <div class="checkout-order-info">

              <strong>
                ${escapeHTML(
                  product?.name ||
                  "Laptop"
                )}
              </strong>

              <span>
                ${escapeHTML(
                  product?.brand ||
                  "Laptop"
                )}
              </span>

            </div>


            <strong class="checkout-order-price">
              ${formatCurrency(price)}
            </strong>

          </div>
        `;

      }).join("");


    /* =====================================================
       TOTAL
       ===================================================== */

    const total =
      cart.reduce(
        (sum, product) =>
          sum +
          Number(product?.price || 0),
        0
      );


    checkout.querySelector(
      "#checkoutTotal"
    ).textContent =
      formatCurrency(total);


    /* =====================================================
       DELIVERY
       ===================================================== */

    const deliveryDays =
      cart.reduce(
        (max, product) => {

          const days =
            Number(
              product?.deliveryDays ??
              product?.delivery_days ??
              0
            );

          return Math.max(
            max,
            Number.isFinite(days)
              ? days
              : 0
          );

        },
        0
      );


    checkout.querySelector(
      "#checkoutDeliveryTime"
    ).textContent =
      deliveryDays > 0
        ? `Within ${deliveryDays} day${
            deliveryDays === 1
              ? ""
              : "s"
          }`
        : "Delivery date to be confirmed";
  }


  /* =======================================================
     VALIDATE FORM
     ======================================================= */

  function validateCheckoutForm() {

    const form =
      document.querySelector(
        "#checkoutForm"
      );


    if (!form) {
      return false;
    }


    const name =
      form.name.value.trim();

    const phone =
      form.phone.value.trim();

    const address =
      form.address.value.trim();

    const city =
      form.city.value.trim();

    const state =
      form.state.value.trim();

    const pincode =
      form.pincode.value.trim();


    /* NAME */

    if (!name) {

      showCheckoutMessage(
        "Please enter your full name."
      );

      return false;

    }


    /* PHONE */

    if (
      !/^[0-9]{10}$/.test(phone)
    ) {

      showCheckoutMessage(
        "Please enter a valid 10-digit mobile number."
      );

      return false;

    }


    /* ADDRESS */

    if (!address) {

      showCheckoutMessage(
        "Please enter your delivery address."
      );

      return false;

    }


    /* CITY */

    if (!city) {

      showCheckoutMessage(
        "Please enter your city."
      );

      return false;

    }


    /* STATE */

    if (!state) {

      showCheckoutMessage(
        "Please enter your state."
      );

      return false;

    }


    /* PINCODE */

    if (
      !/^[0-9]{6}$/.test(pincode)
    ) {

      showCheckoutMessage(
        "Please enter a valid 6-digit pincode."
      );

      return false;

    }


    return true;
  }


  /* =======================================================
     CONTINUE → SPENDING GUARD
     ======================================================= */

  function handleContinue() {

    /* -----------------------------------------------------
       VALIDATE DELIVERY DETAILS
       ----------------------------------------------------- */

    if (
      !validateCheckoutForm()
    ) {

      return;

    }


    /* -----------------------------------------------------
       GET FORM
       ----------------------------------------------------- */

    const form =
      document.querySelector(
        "#checkoutForm"
      );


    if (!form) {

      showCheckoutMessage(
        "Checkout form could not be found."
      );

      return;

    }


    /* -----------------------------------------------------
       SAVE DELIVERY DETAILS
       ----------------------------------------------------- */

    const deliveryDetails = {

      name:
        form.name.value.trim(),

      phone:
        form.phone.value.trim(),

      address:
        form.address.value.trim(),

      city:
        form.city.value.trim(),

      state:
        form.state.value.trim(),

      pincode:
        form.pincode.value.trim()

    };


    window.checkoutDetails =
      deliveryDetails;


    console.log(
      "📦 Delivery details saved:",
      deliveryDetails
    );


    /* -----------------------------------------------------
       OPEN SPENDING GUARD
       ----------------------------------------------------- */

    if (
      typeof window.openSpendingGuard ===
      "function"
    ) {

      window.openSpendingGuard();

      return;

    }


    /* -----------------------------------------------------
       ERROR IF SPENDING GUARD IS NOT LOADED
       ----------------------------------------------------- */

    console.error(
      "❌ Spending Guard is not loaded."
    );


    showCheckoutMessage(
      "Spending Guard could not be opened."
    );

  }


  /* =======================================================
     CHECKOUT MESSAGE
     ======================================================= */

  function showCheckoutMessage(
    message
  ) {

    const old =
      document.querySelector(
        ".checkout-message"
      );


    if (old) {
      old.remove();
    }


    const messageElement =
      document.createElement(
        "div"
      );


    messageElement.className =
      "checkout-message";


    messageElement.textContent =
      message;


    document.body.appendChild(
      messageElement
    );


    requestAnimationFrame(() => {

      messageElement.classList.add(
        "show"
      );

    });


    setTimeout(() => {

      messageElement.classList.remove(
        "show"
      );


      setTimeout(() => {

        if (
          messageElement.parentNode
        ) {

          messageElement.remove();

        }

      }, 250);

    }, 2500);

  }


  /* =======================================================
     OPEN CHECKOUT
     ======================================================= */

  function openCheckout() {

    const cart =
      getCart();


    if (!cart.length) {

      console.error(
        "❌ Cannot open Checkout: cart is empty."
      );

      return;

    }


    const checkout =
      createCheckout();


    updateCheckout();


    requestAnimationFrame(() => {

      checkout.classList.add(
        "show"
      );

    });


    document.body.classList.add(
      "checkout-open"
    );


    /* CLOSE CART BEHIND CHECKOUT */

    if (
      typeof window.closeCart ===
      "function"
    ) {

      window.closeCart();

    }

  }


  /* =======================================================
     CLOSE CHECKOUT
     ======================================================= */

  function closeCheckout() {

    const checkout =
      document.querySelector(
        ".checkout-overlay"
      );


    if (!checkout) {
      return;
    }


    checkout.classList.remove(
      "show"
    );


    document.body.classList.remove(
      "checkout-open"
    );

  }


  /* =======================================================
     ESC KEY
     ======================================================= */

  document.addEventListener(
    "keydown",
    event => {

      if (
        event.key === "Escape"
      ) {

        closeCheckout();

      }

    }
  );


  /* =======================================================
     PUBLIC FUNCTIONS
     ======================================================= */

  window.openCheckout =
    openCheckout;


  window.closeCheckout =
    closeCheckout;


  window.getCheckoutDetails =
    function () {

      return {
        ...(window.checkoutDetails || {})
      };

    };

})();