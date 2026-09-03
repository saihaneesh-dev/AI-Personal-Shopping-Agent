/* =========================================================
   AI SHOPPING AGENT — CART
   ========================================================= */

(function () {
  "use strict";


  /* =======================================================
     CART STATE
     ======================================================= */

  window.shoppingCart = [];


  /* =======================================================
     FIND PRODUCT
     ======================================================= */

  function findProduct(productId) {

    if (
      typeof appState === "undefined" ||
      !productId
    ) {
      return null;
    }


    const allProducts = [
      ...(Array.isArray(appState.products)
        ? appState.products
        : []),

      ...(Array.isArray(appState.displayedProducts)
        ? appState.displayedProducts
        : [])
    ];


    return (
      allProducts.find(
        product =>
          String(product.id) === String(productId)
      ) || null
    );
  }


  /* =======================================================
     ADD PRODUCT TO CART
     ======================================================= */

  function addToCart(product) {

    if (!product) {
      return;
    }


    if (
      typeof appState !== "undefined"
    ) {
      appState.selectedProduct = product;
    }


    const existingIndex =
      window.shoppingCart.findIndex(
        item =>
          String(item.id) === String(product.id)
      );


    if (existingIndex !== -1) {

      showCartToast(
        `${product.name} is already in your cart.`
      );

      updateCartUI();

      if (
        typeof window.updateBudgetSavings ===
        "function"
      ) {
        window.updateBudgetSavings();
      }

      return;
    }


    window.shoppingCart.push(product);


    if (
      typeof window.updateBudgetSavings ===
      "function"
    ) {
      window.updateBudgetSavings();
    }


    showCartToast(
      `${product.name} added to cart.`
    );


    updateCartUI();


    console.log(
      "🛒 Added to cart:",
      product
    );

    console.log(
      "🛒 Current cart:",
      window.shoppingCart
    );
  }


  /* =======================================================
     REMOVE PRODUCT
     ======================================================= */

  function removeFromCart(productId) {

    const index =
      window.shoppingCart.findIndex(
        item =>
          String(item.id) === String(productId)
      );


    if (index === -1) {
      return;
    }


    const removed =
      window.shoppingCart[index];


    window.shoppingCart.splice(index, 1);


    updateCartUI();


    if (
      typeof window.updateBudgetSavings ===
      "function"
    ) {
      window.updateBudgetSavings();
    }


    showCartToast(
      `${removed.name} removed from cart.`
    );
  }


  /* =======================================================
     CART TOTAL
     ======================================================= */

  function getCartTotal() {

    return window.shoppingCart.reduce(
      (total, product) => {

        return (
          total +
          Number(product?.price || 0)
        );

      },
      0
    );
  }


  /* =======================================================
     GET USER BUDGET
     ======================================================= */

  function getShoppingBudget() {

    if (
      typeof appState === "undefined"
    ) {
      return 0;
    }


    const intentBudget =
      Number(
        appState.lastIntent?.budget
      );


    if (
      Number.isFinite(intentBudget) &&
      intentBudget > 0
    ) {
      return intentBudget;
    }


    const filterBudget =
      Number(
        appState.activeFilters?.maxPrice
      );


    if (
      Number.isFinite(filterBudget) &&
      filterBudget > 0
    ) {
      return filterBudget;
    }


    return 0;
  }


  /* =======================================================
     FORMAT CURRENCY
     ======================================================= */

  function formatCartCurrency(value) {

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
      }
    ).format(
      Number(value) || 0
    );
  }


  /* =======================================================
     CART TOAST
     ======================================================= */

  function showCartToast(message) {

    const existingToast =
      document.querySelector(
        ".cart-success-toast"
      );


    if (existingToast) {
      existingToast.remove();
    }


    const toast =
      document.createElement("div");


    toast.className =
      "cart-success-toast";


    toast.innerHTML = `
      <span class="cart-success-icon">
        ✓
      </span>

      <span>
        ${escapeCartHTML(message)}
      </span>
    `;


    document.body.appendChild(toast);


    requestAnimationFrame(() => {
      toast.classList.add("show");
    });


    setTimeout(() => {

      toast.classList.remove("show");

      setTimeout(() => {

        if (toast.parentNode) {
          toast.remove();
        }

      }, 250);

    }, 2500);
  }


  /* =======================================================
     ESCAPE HTML
     ======================================================= */

  function escapeCartHTML(value) {

    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }


  /* =======================================================
     CREATE CART OVERLAY
     ======================================================= */

  function createCartOverlay() {

    const existing =
      document.querySelector(
        ".cart-overlay"
      );


    if (existing) {
      return existing;
    }


    const overlay =
      document.createElement("div");


    overlay.className =
      "cart-overlay";


    overlay.innerHTML = `
      <div
        class="cart-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >

        <div class="cart-header">

          <div>
            <span class="cart-eyebrow">
              SHOPPING CART
            </span>

            <h2>
              Your Cart
            </h2>
          </div>


          <button
            type="button"
            class="cart-close"
            aria-label="Close cart"
          >
            ×
          </button>

        </div>


        <div
          class="cart-items"
          id="cartItems"
        ></div>


        <div
          class="cart-empty"
          id="cartEmpty"
        >
          <div class="cart-empty-icon">
            🛒
          </div>

          <h3>
            Your cart is empty
          </h3>

          <p>
            Add a laptop to continue.
          </p>
        </div>


        <div
          class="cart-footer"
          id="cartFooter"
        >

          <div class="cart-total-row">

            <span>
              Total
            </span>

            <strong id="cartTotal">
              ₹0
            </strong>

          </div>


          <div
            class="cart-budget-check"
            id="cartBudgetCheck"
          ></div>


          <button
            type="button"
            class="cart-checkout-button"
            id="cartCheckoutButton"
          >
            Proceed to Checkout
            <span>→</span>
          </button>

        </div>

      </div>
    `;


    document.body.appendChild(
      overlay
    );


    /* CLOSE */

    overlay
      .querySelector(".cart-close")
      .addEventListener(
        "click",
        closeCart
      );


    /* CLICK OUTSIDE */

    overlay.addEventListener(
      "click",
      event => {

        if (
          event.target === overlay
        ) {
          closeCart();
        }

      }
    );


    /* CHECKOUT */

    overlay
      .querySelector(
        "#cartCheckoutButton"
      )
      .addEventListener(
        "click",
        handleCheckout
      );


    return overlay;
  }


  /* =======================================================
     RENDER CART
     ======================================================= */

  function updateCartUI() {

    const overlay =
      createCartOverlay();


    const itemsContainer =
      overlay.querySelector(
        "#cartItems"
      );


    const emptyState =
      overlay.querySelector(
        "#cartEmpty"
      );


    const footer =
      overlay.querySelector(
        "#cartFooter"
      );


    const totalElement =
      overlay.querySelector(
        "#cartTotal"
      );


    const budgetCheck =
      overlay.querySelector(
        "#cartBudgetCheck"
      );


    const checkoutButton =
      overlay.querySelector(
        "#cartCheckoutButton"
      );


    if (
      window.shoppingCart.length === 0
    ) {

      itemsContainer.innerHTML =
        "";

      itemsContainer.style.display =
        "none";

      emptyState.style.display =
        "flex";

      footer.style.display =
        "none";

      return;
    }


    itemsContainer.style.display =
      "flex";

    emptyState.style.display =
      "none";

    footer.style.display =
      "block";


    itemsContainer.innerHTML =
      window.shoppingCart
        .map(product => {

          const price =
            Number(
              product?.price || 0
            );


          const visual =
            typeof getLaptopVisual ===
            "function"
              ? getLaptopVisual(product)
              : "";


          return `
            <div
              class="cart-item"
              data-cart-item="${escapeCartHTML(
                String(product?.id || "")
              )}"
            >

              <div class="cart-item-visual">
                ${visual}
              </div>


              <div class="cart-item-info">

                <span class="cart-item-brand">
                  ${escapeCartHTML(
                    product?.brand ||
                    "Laptop"
                  )}
                </span>

                <h3>
                  ${escapeCartHTML(
                    product?.name ||
                    "Laptop"
                  )}
                </h3>


                <div class="cart-item-meta">
                  ${escapeCartHTML(
                    product?.processor ||
                    "Laptop"
                  )}
                  ${product?.ram !== undefined
                    ? ` · ${escapeCartHTML(
                        String(product.ram)
                      )}GB RAM`
                    : ""
                  }
                </div>


                <strong class="cart-item-price">
                  ${formatCartCurrency(price)}
                </strong>

              </div>


              <button
                type="button"
                class="cart-remove-button"
                data-remove-cart="${escapeCartHTML(
                  String(product?.id || "")
                )}"
                aria-label="Remove product"
              >
                ×
              </button>

            </div>
          `;

        })
        .join("");


    const total =
      getCartTotal();


    totalElement.textContent =
      formatCartCurrency(total);


    const budget =
      getShoppingBudget();


    if (
      budget > 0 &&
      total <= budget
    ) {

      const remaining =
        budget - total;


      budgetCheck.innerHTML = `
        <div class="budget-check safe">

          <span class="budget-check-icon">
            ✓
          </span>

          <div>

            <strong>
              Within your budget
            </strong>

            <span>
              ${formatCartCurrency(
                remaining
              )} remaining
            </span>

          </div>

        </div>
      `;

      checkoutButton.disabled =
        false;

    } else if (
      budget > 0 &&
      total > budget
    ) {

      const over =
        total - budget;


      budgetCheck.innerHTML = `
        <div class="budget-check warning">

          <span class="budget-check-icon">
            !
          </span>

          <div>

            <strong>
              Over your budget
            </strong>

            <span>
              ${formatCartCurrency(
                over
              )} above your ${formatCartCurrency(
                budget
              )} budget
            </span>

          </div>

        </div>
      `;

      checkoutButton.disabled =
        false;

    } else {

      budgetCheck.innerHTML = `
        <div class="budget-check neutral">

          <span class="budget-check-icon">
            ₹
          </span>

          <div>

            <strong>
              Budget not set
            </strong>

            <span>
              We'll check your spending before payment.
            </span>

          </div>

        </div>
      `;

      checkoutButton.disabled =
        false;
    }
  }


  /* =======================================================
     OPEN CART
     ======================================================= */

  function openCart() {

    const overlay =
      createCartOverlay();


    updateCartUI();


    requestAnimationFrame(() => {
      overlay.classList.add("show");
    });


    document.body.classList.add(
      "cart-open"
    );
  }


  /* =======================================================
     CLOSE CART
     ======================================================= */

  function closeCart() {

    const overlay =
      document.querySelector(
        ".cart-overlay"
      );


    if (!overlay) {
      return;
    }


    overlay.classList.remove(
      "show"
    );


    document.body.classList.remove(
      "cart-open"
    );
  }


  /* =======================================================
     CHECKOUT
     ======================================================= */

  function handleCheckout() {

    if (
      window.shoppingCart.length === 0
    ) {

      showCartToast(
        "Your cart is empty."
      );

      return;
    }


    console.log(
      "🧾 Checkout started:",
      window.shoppingCart
    );

if (
  typeof window.openCheckout ===
  "function"
) {
  window.openCheckout();
}
  }
    /* =======================================================
     CHECKOUT BUTTON CLICK
     ======================================================= */

  document.addEventListener("click", function (event) {

    const checkoutButton =
      event.target.closest("#cartCheckoutButton");

    if (!checkoutButton) {
      return;
    }

    handleCheckout();

  });


  /* =======================================================
     ADD TO CART CLICK
     ======================================================= */

  document.addEventListener(
    "click",
    function (event) {

      const button =
        event.target.closest(
          "[data-add-to-cart]"
        );


      if (!button) {
        return;
      }


      const productId =
        button.getAttribute(
          "data-add-to-cart"
        );


      const product =
        findProduct(productId);


      if (!product) {

        showCartToast(
          "Unable to add this product to cart."
        );

        return;
      }


      addToCart(product);


      const modalOverlay =
        button.closest(
          ".product-modal-overlay"
        );


      if (modalOverlay) {
        modalOverlay.remove();
      }

    }
  );


  /* =======================================================
     REMOVE FROM CART CLICK
     ======================================================= */

  document.addEventListener(
    "click",
    function (event) {

      const button =
        event.target.closest(
          "[data-remove-cart]"
        );


      if (!button) {
        return;
      }


      const productId =
        button.getAttribute(
          "data-remove-cart"
        );


      removeFromCart(
        productId
      );
    }
  );


  /* =======================================================
     OPEN CART CLICK
     ======================================================= */

  document.addEventListener(
    "click",
    function (event) {

      const button =
        event.target.closest(
          "[data-open-cart]"
        );


      if (!button) {
        return;
      }


      openCart();
    }
  );


  /* =======================================================
     ESC KEY
     ======================================================= */

  document.addEventListener(
    "keydown",
    function (event) {

      if (
        event.key === "Escape"
      ) {
        closeCart();
      }

    }
  );


  /* =======================================================
     PUBLIC FUNCTIONS
     ======================================================= */

  window.addToCart =
    addToCart;


  window.getCart =
    function () {
      return [
        ...window.shoppingCart
      ];
    };


  window.clearCart =
    function () {

      window.shoppingCart =
        [];

      updateCartUI();
    };


  window.openCart =
    openCart;


  window.closeCart =
    closeCart;


  window.updateCartUI =
    updateCartUI;

})();