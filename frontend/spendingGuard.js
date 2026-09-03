/* =========================================================
   AI SHOPPING AGENT — SPENDING GUARD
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


  function getCart() {
    return typeof window.getCart === "function"
      ? window.getCart()
      : [];
  }


  function getCartTotal() {
    return getCart().reduce(
      (sum, product) =>
        sum + Number(product?.price || 0),
      0
    );
  }


  /* =======================================================
     GET SHOPPING BUDGET
     ======================================================= */

  function getBudget() {

    /*
     * First preference:
     * Budget explicitly extracted by the AI intent.
     */

    if (
      window.appState &&
      window.appState.lastIntent &&
      Number(window.appState.lastIntent.budget) > 0
    ) {
      return Number(
        window.appState.lastIntent.budget
      );
    }


    /*
     * Second preference:
     * The current Max Price requirement.
     *
     * In this MVP the Max Price requirement represents
     * the user's shopping budget for the laptop.
     */

    if (
      window.appState &&
      window.appState.activeFilters &&
      Number(window.appState.activeFilters.maxPrice) > 0
    ) {
      return Number(
        window.appState.activeFilters.maxPrice
      );
    }


    /*
     * No budget available.
     */

    return null;
  }


  /* =======================================================
     CREATE SPENDING GUARD
     ======================================================= */

  function createSpendingGuard() {

    const existing =
      document.querySelector(
        ".spending-guard-overlay"
      );

    if (existing) {
      return existing;
    }


    const overlay =
      document.createElement("div");

    overlay.className =
      "spending-guard-overlay";


    overlay.innerHTML = `

      <div
        class="spending-guard-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Spending Guard"
      >

        <div class="spending-guard-header">

          <div>

            <span class="spending-guard-eyebrow">
              AI PURCHASE CHECK
            </span>

            <h2>
              Spending Guard
            </h2>

            <p>
              Let's make sure this purchase fits your plan.
            </p>

          </div>

          <button
            type="button"
            class="spending-guard-close"
            aria-label="Close"
          >
            ×
          </button>

        </div>


        <div class="spending-guard-body">

          <div
            class="spending-guard-status"
            id="spendingGuardStatus"
          >

            <div
              class="spending-guard-status-icon"
              id="spendingGuardStatusIcon"
            >
              ✓
            </div>

            <div>

              <strong
                id="spendingGuardStatusTitle"
              >
                SAFE TO BUY
              </strong>

              <span
                id="spendingGuardStatusText"
              >
                Checking your purchase...
              </span>

            </div>

          </div>


          <div class="spending-guard-summary">

            <div class="spending-guard-card">

              <span>
                Shopping Budget
              </span>

              <strong id="guardBudget">
                —
              </strong>

            </div>


            <div class="spending-guard-card">

              <span>
                Purchase Total
              </span>

              <strong id="guardTotal">
                ₹0
              </strong>

            </div>


            <div class="spending-guard-card">

              <span id="guardDifferenceLabel">
                Remaining Budget
              </span>

              <strong id="guardDifference">
                —
              </strong>

            </div>

          </div>


          <div class="spending-guard-explanation">

            <div class="spending-guard-explanation-icon">
              ✦
            </div>

            <div>

              <strong>
                AI Spending Analysis
              </strong>

              <p id="guardExplanation">
                Checking your purchase against your budget...
              </p>

            </div>

          </div>


          <div
            class="spending-guard-progress-section"
            id="spendingGuardProgressSection"
          >

            <div class="spending-guard-progress-header">

              <span>
                Budget Usage
              </span>

              <strong id="guardUsage">
                0%
              </strong>

            </div>

            <div class="spending-guard-progress">

              <div id="guardProgressBar"></div>

            </div>

          </div>


          <div class="spending-guard-approval">

            <div class="spending-guard-check">
              ✓
            </div>

            <div>

              <strong>
                Your approval is required
              </strong>

              <span id="spendingGuardApprovalText">
                The agent will not initiate payment without your confirmation.
              </span>

            </div>

          </div>

        </div>


        <div class="spending-guard-footer">

          <button
            type="button"
            class="spending-guard-back"
            id="spendingGuardBack"
          >
            ← Back
          </button>

          <button
            type="button"
            class="spending-guard-continue"
            id="spendingGuardContinue"
          >
            Continue to Payment
            <span>→</span>
          </button>

        </div>

      </div>

    `;


    document.body.appendChild(
      overlay
    );


    overlay
      .querySelector(
        ".spending-guard-close"
      )
      .addEventListener(
        "click",
        closeSpendingGuard
      );


    overlay
      .querySelector(
        "#spendingGuardBack"
      )
      .addEventListener(
        "click",
        () => {

          closeSpendingGuard();

          if (
            typeof window.openCheckout ===
            "function"
          ) {
            window.openCheckout();
          }

        }
      );


    overlay
      .querySelector(
        "#spendingGuardContinue"
      )
      .addEventListener(
        "click",
        handleGuardContinue
      );


    return overlay;
  }


  /* =======================================================
     UPDATE
     ======================================================= */

  function updateSpendingGuard() {

    const guard =
      createSpendingGuard();


    const cart =
      getCart();


    const budget =
      getBudget();


    /*
     * IMPORTANT:
     * Spending Guard reads the SAME cart that Checkout reads.
     */

    const total =
      cart.reduce(
        (sum, product) =>
          sum + Number(product?.price || 0),
        0
      );


    console.log(
      "🛡️ Spending Guard purchase:",
      cart.map(product => ({
        id: product?.id,
        name: product?.name,
        price: product?.price
      }))
    );


    console.log(
      "🛡️ Spending Guard total:",
      total
    );


    /*
     * =====================================================
     * NO BUDGET
     * =====================================================
     */

    if (budget === null) {

      guard.querySelector(
        "#guardBudget"
      ).textContent =
        "Not set";


      guard.querySelector(
        "#guardTotal"
      ).textContent =
        formatCurrency(total);


      guard.querySelector(
        "#guardDifferenceLabel"
      ).textContent =
        "Budget Status";


      guard.querySelector(
        "#guardDifference"
      ).textContent =
        "No limit";


      guard.querySelector(
        "#spendingGuardStatus"
      ).className =
        "spending-guard-status safe";


      guard.querySelector(
        "#spendingGuardStatusIcon"
      ).textContent =
        "✓";


      guard.querySelector(
        "#spendingGuardStatusTitle"
      ).textContent =
        "NO BUDGET SET";


      guard.querySelector(
        "#spendingGuardStatusText"
      ).textContent =
        "You haven't set a shopping budget for this purchase.";


      guard.querySelector(
        "#guardExplanation"
      ).textContent =
        `No spending limit was provided, so the agent won't block your purchase. You can review the amount and decide whether you want to continue.`;


      guard.querySelector(
        "#spendingGuardProgressSection"
      ).style.display =
        "none";


      guard.querySelector(
        "#spendingGuardApprovalText"
      ).textContent =
        "Review the purchase and approve it if you want to continue.";


      guard.querySelector(
        "#spendingGuardContinue"
      ).innerHTML =
        `Continue to Payment <span>→</span>`;


      window.spendingGuardResult = {

        budget: null,

        total,

        difference: null,

        usage: null,

        safe: true,

        hasBudget: false,

        overBudget: false

      };


      return;
    }


    /*
     * =====================================================
     * BUDGET EXISTS
     * =====================================================
     */

    const difference =
      budget - total;


    const usage =
      budget > 0
        ? Math.round(
            (total / budget) * 100
          )
        : 0;


    guard.querySelector(
      "#spendingGuardProgressSection"
    ).style.display =
      "";


    guard.querySelector(
      "#guardBudget"
    ).textContent =
      formatCurrency(budget);


    guard.querySelector(
      "#guardTotal"
    ).textContent =
      formatCurrency(total);


    const differenceElement =
      guard.querySelector(
        "#guardDifference"
      );


    const differenceLabel =
      guard.querySelector(
        "#guardDifferenceLabel"
      );


    const status =
      guard.querySelector(
        "#spendingGuardStatus"
      );


    const statusIcon =
      guard.querySelector(
        "#spendingGuardStatusIcon"
      );


    const statusTitle =
      guard.querySelector(
        "#spendingGuardStatusTitle"
      );


    const statusText =
      guard.querySelector(
        "#spendingGuardStatusText"
      );


    const explanation =
      guard.querySelector(
        "#guardExplanation"
      );


    const progress =
      guard.querySelector(
        "#guardProgressBar"
      );


    const usageText =
      guard.querySelector(
        "#guardUsage"
      );


    const continueButton =
      guard.querySelector(
        "#spendingGuardContinue"
      );


    /*
     * =====================================================
     * WITHIN BUDGET
     * =====================================================
     */

    if (difference >= 0) {

      differenceLabel.textContent =
        "Remaining Budget";


      differenceElement.textContent =
        formatCurrency(difference);


      status.className =
        "spending-guard-status safe";


      statusIcon.textContent =
        "✓";


      statusTitle.textContent =
        "SAFE TO BUY";


      statusText.textContent =
        "This purchase stays within your planned budget.";


      explanation.textContent =
        `You will have ${formatCurrency(
          difference
        )} remaining after this purchase. The purchase uses ${Math.min(
          usage,
          100
        )}% of your planned budget.`;


      continueButton.innerHTML =
        `Continue to Payment <span>→</span>`;


      guard.querySelector(
        "#spendingGuardApprovalText"
      ).textContent =
        "The agent will proceed only after you explicitly approve this purchase.";

    }


    /*
     * =====================================================
     * OVER BUDGET
     * =====================================================
     */

    else {

      const over =
        Math.abs(difference);


      differenceLabel.textContent =
        "Over Budget";


      differenceElement.textContent =
        formatCurrency(over);


      status.className =
        "spending-guard-status warning";


      statusIcon.textContent =
        "!";


      statusTitle.textContent =
        "OVER BUDGET";


      statusText.textContent =
        "This purchase exceeds your planned shopping budget.";


      explanation.textContent =
        `This purchase is ${formatCurrency(
          over
        )} above your planned budget. You can still continue if you are comfortable with the additional spending.`;


      continueButton.innerHTML =
        `Continue Anyway <span>→</span>`;


      guard.querySelector(
        "#spendingGuardApprovalText"
      ).textContent =
        "The agent will proceed only after you explicitly approve this purchase.";

    }


    usageText.textContent =
      `${usage}%`;


    progress.style.width =
      `${Math.min(
        usage,
        100
      )}%`;


    /*
     * IMPORTANT:
     * safe is TRUE because Spending Guard is a warning,
     * not a hard blocker.
     */

    window.spendingGuardResult = {

      budget,

      total,

      difference,

      usage,

      safe: true,

      hasBudget: true,

      overBudget:
        difference < 0

    };

  }


  /* =======================================================
     CONTINUE → PAYMENT OPTIMIZER
     ======================================================= */

  function handleGuardContinue() {

    const result =
      window.spendingGuardResult;


    if (!result) {

      showGuardMessage(
        "Unable to verify this purchase."
      );

      return;

    }


    /*
     * User has explicitly approved continuing.
     */

    window.spendingGuardApproved =
      true;


    window.spendingGuardApprovalDetails = {

      approved: true,

      budget:
        result.budget,

      total:
        result.total,

      overBudget:
        result.overBudget || false,

      approvedAt:
        new Date().toISOString()

    };


    console.log(
      "🛡️ Spending Guard approved:",
      window.spendingGuardApprovalDetails
    );


    /*
     * IMPORTANT:
     * Do NOT use a timeout here.
     * Open the next stage immediately.
     */

    if (
      typeof window.openPaymentOptimizer !==
      "function"
    ) {

      console.error(
        "❌ Payment Optimizer is not loaded."
      );


      showGuardMessage(
        "Payment Optimizer is not loaded."
      );

      return;

    }


    /*
     * Close current overlay.
     */

    closeSpendingGuard();


    /*
     * Open Payment Optimizer immediately.
     */

    window.openPaymentOptimizer();

  }


  /* =======================================================
     OPEN
     * ======================================================= */

  function openSpendingGuard() {

    const cart =
      getCart();


    if (!cart.length) {

      console.error(
        "❌ Cannot open Spending Guard: cart is empty."
      );

      return;

    }


    const guard =
      createSpendingGuard();


    updateSpendingGuard();


    requestAnimationFrame(() => {

      guard.classList.add(
        "show"
      );

    });


    document.body.classList.add(
      "spending-guard-open"
    );


    if (
      typeof window.closeCheckout ===
      "function"
    ) {

      window.closeCheckout();

    }

  }


  /* =======================================================
     CLOSE
     ======================================================= */

  function closeSpendingGuard() {

    const guard =
      document.querySelector(
        ".spending-guard-overlay"
      );


    if (!guard) {
      return;
    }


    guard.classList.remove(
      "show"
    );


    document.body.classList.remove(
      "spending-guard-open"
    );

  }


  /* =======================================================
     MESSAGE
     ======================================================= */

  function showGuardMessage(
    message
  ) {

    const old =
      document.querySelector(
        ".spending-guard-message"
      );


    if (old) {
      old.remove();
    }


    const messageElement =
      document.createElement(
        "div"
      );


    messageElement.className =
      "spending-guard-message";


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
     ESC
     ======================================================= */

  document.addEventListener(
    "keydown",
    event => {

      if (
        event.key === "Escape"
      ) {

        closeSpendingGuard();

      }

    }
  );


  /* =======================================================
     PUBLIC API
     ======================================================= */

  window.openSpendingGuard =
    openSpendingGuard;


  window.closeSpendingGuard =
    closeSpendingGuard;

})();