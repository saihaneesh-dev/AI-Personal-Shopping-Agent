/* =========================================================
   AI SHOPPING AGENT — BUDGET SAVINGS
   ========================================================= */

(function () {
  "use strict";

  /* =======================================================
     HELPERS
     ======================================================= */

  function formatCurrency(value) {
    if (!Number.isFinite(value)) {
      return "—";
    }

    return "₹" + Math.round(value).toLocaleString("en-IN");
  }


  function getBudget() {
    try {
      /* First priority: AI intent budget */
      if (
        typeof appState !== "undefined" &&
        appState.lastIntent &&
        appState.lastIntent.budget !== undefined &&
        appState.lastIntent.budget !== null
      ) {
        const budget = Number(appState.lastIntent.budget);

        if (Number.isFinite(budget) && budget > 0) {
          return budget;
        }
      }
    } catch (error) {
      /* Continue to filter budget */
    }


    try {
      /* Second priority: current price filter */
      if (
        typeof appState !== "undefined" &&
        appState.activeFilters &&
        appState.activeFilters.maxPrice !== undefined
      ) {
        const budget = Number(appState.activeFilters.maxPrice);

        if (Number.isFinite(budget) && budget > 0) {
          return budget;
        }
      }
    } catch (error) {
      /* Continue */
    }


    return null;
  }


  function getSelectedProduct() {
    try {
      /* First priority: product explicitly selected */
      if (
        typeof appState !== "undefined" &&
        appState.selectedProduct
      ) {
        return appState.selectedProduct;
      }
    } catch (error) {
      /* Continue */
    }


    try {
      /* Second priority: best displayed recommendation */
      if (
        typeof appState !== "undefined" &&
        Array.isArray(appState.displayedProducts) &&
        appState.displayedProducts.length > 0
      ) {
        return appState.displayedProducts[0];
      }
    } catch (error) {
      /* Continue */
    }


    try {
      /* Third priority: loaded products */
      if (
        typeof appState !== "undefined" &&
        Array.isArray(appState.products) &&
        appState.products.length > 0
      ) {
        return appState.products[0];
      }
    } catch (error) {
      /* Continue */
    }


    return null;
  }


  /* =======================================================
     UPDATE BUDGET SAVINGS
     ======================================================= */

  function updateBudgetSavings() {
    const card = document.getElementById("budgetSavingsCard");

    if (!card) {
      return;
    }


    const amountElement =
      document.getElementById("budgetSavingsAmount");

    const labelElement =
      document.getElementById("budgetSavingsLabel");

    const progressElement =
      document.getElementById("budgetSavingsProgress");

    const textElement =
      document.getElementById("budgetSavingsText");

    const budgetElement =
      document.getElementById("budgetAmount");

    const productElement =
      document.getElementById("selectedProductPrice");


    const budget = getBudget();
    const product = getSelectedProduct();


    /* =====================================================
       NO DATA STATE
       ===================================================== */

    if (!budget || !product || product.price === undefined) {

      if (amountElement) {
        amountElement.textContent = "—";
      }

      if (labelElement) {
        labelElement.textContent = "Select a product";
      }

      if (budgetElement) {
        budgetElement.textContent = "—";
      }

      if (productElement) {
        productElement.textContent = "—";
      }

      if (textElement) {
        textElement.textContent =
          "Select a product to see your savings.";
      }

      if (progressElement) {
        progressElement.style.width = "0%";
      }

      const circle = card.querySelector(".spending-circle");

      if (circle) {
        circle.style.setProperty("--budget-progress", "0%");
      }

      return;
    }


    /* =====================================================
       CALCULATE
       ===================================================== */

    const productPrice = Number(product.price);

    if (!Number.isFinite(productPrice)) {
      return;
    }


    const difference = budget - productPrice;


    /* =====================================================
       UNDER BUDGET
       ===================================================== */

    if (difference >= 0) {

      const savingsPercent =
        budget > 0
          ? (difference / budget) * 100
          : 0;


      /*
       * Circle represents how much of the budget
       * remains after choosing the product.
       */
      const progress =
        Math.min(
          100,
          Math.max(0, savingsPercent)
        );


      if (amountElement) {
        amountElement.textContent =
          formatCurrency(difference);
      }

      if (labelElement) {
        labelElement.textContent = "saved from budget";
      }

      if (budgetElement) {
        budgetElement.textContent =
          formatCurrency(budget);
      }

      if (productElement) {
        productElement.textContent =
          formatCurrency(productPrice);
      }

      if (progressElement) {
        progressElement.style.width =
          `${progress}%`;
      }

      const circle =
        card.querySelector(".spending-circle");

      if (circle) {
        circle.style.setProperty(
          "--budget-progress",
          `${progress}%`
        );
      }

      if (textElement) {
        textElement.innerHTML =
          `<strong>${formatCurrency(difference)}</strong> remaining — ${savingsPercent.toFixed(1)}% under budget.`;
      }

      card.dataset.status = "under-budget";
    }


    /* =====================================================
       OVER BUDGET
       ===================================================== */

    else {

      const overAmount =
        Math.abs(difference);

      const overPercent =
        budget > 0
          ? (overAmount / budget) * 100
          : 0;


      if (amountElement) {
        amountElement.textContent =
          formatCurrency(overAmount);
      }

      if (labelElement) {
        labelElement.textContent = "over budget";
      }

      if (budgetElement) {
        budgetElement.textContent =
          formatCurrency(budget);
      }

      if (productElement) {
        productElement.textContent =
          formatCurrency(productPrice);
      }

      if (progressElement) {
        progressElement.style.width = "100%";
      }

      const circle =
        card.querySelector(".spending-circle");

      if (circle) {
        circle.style.setProperty(
          "--budget-progress",
          "100%"
        );
      }

      if (textElement) {
        textElement.innerHTML =
          `<strong>${formatCurrency(overAmount)}</strong> over budget — ${overPercent.toFixed(1)}% above your limit.`;
      }

      card.dataset.status = "over-budget";
    }
  }


  /* =======================================================
     WATCH FOR APP STATE / UI CHANGES
     ======================================================= */

  function startBudgetSavings() {

    updateBudgetSavings();


    /*
     * The existing application changes products and filters
     * dynamically. We periodically check the existing state
     * instead of modifying the main script.js.
     */
    let lastBudget = null;
    let lastProductId = null;


    setInterval(function () {

      let currentBudget = null;
      let currentProductId = null;


      try {
        currentBudget = getBudget();
      } catch (error) {
        currentBudget = null;
      }


      try {
        const product = getSelectedProduct();

        if (product) {
          currentProductId =
            product.id ||
            product.name ||
            product.price;
        }
      } catch (error) {
        currentProductId = null;
      }


      if (
        currentBudget !== lastBudget ||
        currentProductId !== lastProductId
      ) {

        lastBudget = currentBudget;
        lastProductId = currentProductId;

        updateBudgetSavings();
      }

    }, 500);
  }


  /* =======================================================
     START
     ======================================================= */

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      startBudgetSavings
    );

  } else {

    startBudgetSavings();

  }


  /*
   * Make the updater available globally.
   * This will also be useful later when we connect
   * Spending Guard and Checkout.
   */
  window.updateBudgetSavings =
    updateBudgetSavings;

})();