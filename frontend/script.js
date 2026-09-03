// =========================================================
// AI SHOPPING AGENT — FRONTEND JAVASCRIPT
// =========================================================

const API_BASE ="https://ai-shopping-agent-api.onrender.com/api";


// =========================================================
// AUTHENTICATION HELPER
// =========================================================

function readAuthToken() {

  // Prefer auth.js helper if available
  if (
    typeof window.getAuthToken === "function"
  ) {

    return window.getAuthToken();

  }


  // Fallback
  return localStorage.getItem(
    "shoppingAgentToken"
  );

}


// =========================================================
// API FETCH HELPER
// Automatically sends JWT token
// =========================================================

async function apiFetch(
  url,
  options = {}
) {

  const token =
    readAuthToken();


  const headers = {
    ...(options.headers || {})
  };


  // -------------------------------------------------------
  // JSON CONTENT TYPE
  // -------------------------------------------------------

  if (
    options.body &&
    !headers["Content-Type"]
  ) {

    headers["Content-Type"] =
      "application/json";

  }


  // -------------------------------------------------------
  // JWT AUTHORIZATION
  // -------------------------------------------------------

  if (token) {

    headers["Authorization"] =
      `Bearer ${token}`;

  }


  console.log(
    "🌐 API Request:",
    url
  );


  if (token) {

    console.log(
      "🔐 Authorization token attached"
    );

  } else {

    console.warn(
      "⚠️ No authentication token found"
    );

  }


  const response =
    await fetch(
      url,
      {
        ...options,
        headers
      }
    );


  // =====================================================
  // HANDLE UNAUTHORIZED
  // =====================================================

  if (
    response.status === 401
  ) {

    console.warn(
      "⚠️ Authentication expired or invalid."
    );


    localStorage.removeItem(
      "shoppingAgentToken"
    );

    localStorage.removeItem(
      "shoppingAgentUser"
    );


    showToast(
      "🔐 Session expired. Please login again."
    );


    setTimeout(
      () => {

        if (
          typeof window.logoutUser ===
          "function"
        ) {

          window.logoutUser();

        } else {

          window.location.href =
            "login.html";

        }

      },
      700
    );

  }


  return response;

}


// =========================================================
// SAFE JSON RESPONSE
// =========================================================

async function getJSON(
  response
) {

  try {

    return await response.json();

  } catch (error) {

    console.error(
      "❌ Invalid JSON response:",
      error
    );


    return {};

  }

}


// =========================================================
// APPLICATION STATE
// =========================================================

const appState = {

  products: [],

  displayedProducts: [],

  lastSearch: "",

  lastIntent: null,

  activeFilters: {

    maxPrice: 70000,

    minRating: null,

    useCase: "",

    maxDeliveryDays: null

  },

  selectedProduct: null,

  isSearching: false,

  isLoadingProducts: false

};

window.appState = appState;


// =========================================================
// DOM HELPERS
// =========================================================

function $(selector) {

  return document.querySelector(
    selector
  );

}


function $all(selector) {

  return document.querySelectorAll(
    selector
  );

}


// =========================================================
// MAIN ELEMENTS
// =========================================================

let searchInput = null;

let searchButton = null;


// =========================================================
// INITIALIZATION
// =========================================================

document.addEventListener(
  "DOMContentLoaded",
  () => {

    console.log(
      "🛍️ AI Shopping Agent frontend loaded"
    );


    // -----------------------------------------------------
    // AUTHENTICATION
    // -----------------------------------------------------

    if (
      typeof window.checkAuthentication ===
      "function"
    ) {

      const authenticated =
        window.checkAuthentication();


      if (!authenticated) {

        console.warn(
          "⚠️ User is not authenticated."
        );

      }

    }


    // -----------------------------------------------------
    // FIND ELEMENTS
    // -----------------------------------------------------

    findMainElements();


    // -----------------------------------------------------
    // SETUP UI
    // -----------------------------------------------------

    setupSearch();

    setupRatingFilter();

    setupPriceSlider();

    setupFilterButtons();

    setupNavigation();

    setupProductInteractions();


    // -----------------------------------------------------
    // BACKEND
    // -----------------------------------------------------

    checkBackend();


    // -----------------------------------------------------
    // LOAD PRODUCTS
    // -----------------------------------------------------

    loadAllProducts(true);

  }
);


// =========================================================
// FIND MAIN ELEMENTS
// =========================================================

function findMainElements() {

  searchInput =

    $("#shoppingInput") ||

    $("#searchInput") ||

    $(".search-box input") ||

    $(".search-input") ||

    $("input[type='text']");


  searchButton =

    $("#searchButton") ||

    $(".search-button") ||

    $("button[type='submit']");

}


// =========================================================
// SEARCH SETUP
// =========================================================

function setupSearch() {

  if (!searchInput) {

    console.warn(
      "⚠️ Search input not found"
    );

    return;

  }


  if (searchButton) {

    searchButton.addEventListener(
      "click",
      handleSearch
    );

  }


  searchInput.addEventListener(
    "keydown",
    event => {

      if (
        event.key === "Enter"
      ) {

        event.preventDefault();

        handleSearch();

      }

    }
  );

}


// =========================================================
// BACKEND HEALTH CHECK
// =========================================================

async function checkBackend() {

  try {

    // Health endpoint is public
    const response =
      await fetch(
        `${API_BASE}/health`
      );


    if (!response.ok) {

      throw new Error(
        "Backend health check failed."
      );

    }


    const data =
      await getJSON(
        response
      );


    console.log(
      "✅ Backend connected:",
      data.message
    );


    showToast(
      "🟢 AI Shopping Agent connected"
    );


  } catch (error) {

    console.warn(
      "⚠️ Backend is not running.",
      error
    );


    showToast(
      "🔴 Backend is not connected"
    );

  }

}


// =========================================================
// MAIN SEARCH
// =========================================================

async function handleSearch() {

  if (!searchInput) {

    showToast(
      "Search box not found."
    );

    return;

  }


  const message =
    searchInput.value.trim();


  // -------------------------------------------------------
  // EMPTY SEARCH
  // -------------------------------------------------------

  if (!message) {

    showToast(
      "Please tell me what you want to buy."
    );


    searchInput.focus();

    return;

  }


  // -------------------------------------------------------
  // PREVENT DUPLICATE REQUEST
  // -------------------------------------------------------

  if (
    appState.isSearching
  ) {

    return;

  }


  // -------------------------------------------------------
  // CHECK LOGIN
  // -------------------------------------------------------

  const token =
    readAuthToken();


  if (!token) {

    showToast(
      "🔐 Please login to search."
    );


    return;

  }


  // -------------------------------------------------------
  // START SEARCH
  // -------------------------------------------------------

  appState.isSearching =
    true;

  appState.lastSearch =
    message;


  setSearchLoading(
    true
  );


  showLoading();


  try {

    console.log(
      "🧠 User request:",
      message
    );


    // =====================================================
    // RECOMMENDATION API
    // =====================================================

    const response =
      await apiFetch(
        `${API_BASE}/recommend`,
        {

          method: "POST",

          body:
            JSON.stringify({
              message
            })

        }
      );


    const data =
      await getJSON(
        response
      );


    console.log(
      "📦 Recommendation response:",
      data
    );


    // -----------------------------------------------------
    // API ERROR
    // -----------------------------------------------------

    if (
      !response.ok ||
      !data.success
    ) {

      throw new Error(
        data.error ||
        data.message ||
        "Unable to generate recommendation."
      );

    }


    // -----------------------------------------------------
    // SAVE INTENT
    // -----------------------------------------------------

    appState.lastIntent =
      data.intent || null;


    // -----------------------------------------------------
    // UPDATE REQUIREMENTS
    // -----------------------------------------------------

    if (
      data.intent
    ) {

      updateRequirements(
        data.intent
      );

    }


    // -----------------------------------------------------
    // UPDATE RECOMMENDATIONS
    // -----------------------------------------------------

    if (
      data.recommendation
    ) {

      renderRecommendations(
        data.recommendation,
        data.intent
      );

    }


    // -----------------------------------------------------
    // UPDATE DECISION
    // -----------------------------------------------------

    if (
      data.decision
    ) {

      updateDecision(
        data.decision
      );

    }


    // -----------------------------------------------------
    // UPDATE PRICE INSIGHTS
    // -----------------------------------------------------

    if (
      data.recommendation &&
      data.recommendation.bestProduct
    ) {

      updatePriceInsights(
        data.recommendation.bestProduct
      );

    }


    showToast(
      "✨ Recommendations updated!"
    );


  } catch (error) {

    console.error(
      "❌ Search error:",
      error
    );


    showError(
      error.message
    );


  } finally {

    appState.isSearching =
      false;


    setSearchLoading(
      false
    );

  }

}


// =========================================================
// SEARCH BUTTON LOADING
// =========================================================

function setSearchLoading(
  isLoading
) {

  if (!searchButton) {

    return;

  }


  if (isLoading) {

    searchButton.disabled =
      true;


    searchButton.dataset.originalText =
      searchButton.innerHTML;


    searchButton.innerHTML =
      "⏳ Searching...";


  } else {

    searchButton.disabled =
      false;


    searchButton.innerHTML =
      searchButton.dataset.originalText ||
      "🔍 Search";

  }

}


// =========================================================
// LOADING
// =========================================================

function showLoading() {

  const container =
    getRecommendationContainer();


  if (!container) {

    return;

  }


  container.innerHTML = `

    <div class="loading">

      <div class="spinner"></div>

      <span>
        Finding the best products for you...
      </span>

    </div>

  `;

}


// =========================================================
// ERROR
// =========================================================

function showError(
  message
) {

  const container =
    getRecommendationContainer();


  if (!container) {

    return;

  }


  container.innerHTML = `

    <div class="empty-state">

      <h3>
        Something went wrong
      </h3>

      <p>
        ${escapeHTML(
          message
        )}
      </p>

      <p style="margin-top:10px;">
        Please make sure the backend server is running.
      </p>

      <button
        type="button"
        class="details-button"
        onclick="loadAllProducts()"
        style="margin-top:15px;"
      >
        Try Again
      </button>

    </div>

  `;


  updateResultCount(
    0
  );

}


// =========================================================
// RECOMMENDATION CONTAINER
// =========================================================

function getRecommendationContainer() {

  return (

    $("#recommendations") ||

    $("#recommendationList") ||

    $(".recommendations") ||

    $(".recommendation-list") ||

    $(".products-list") ||

    $(".product-list")

  );

}


// =========================================================
// UPDATE REQUIREMENTS
// =========================================================

function updateRequirements(
  intent
) {

  if (!intent) {

    return;

  }


  // =====================================================
  // CATEGORY
  // =====================================================

  updateText(
    [
      "#requirementCategory",
      "[data-requirement='category']"
    ],
    capitalize(
      intent.category ||
      "Laptop"
    )
  );


  // =====================================================
  // BUDGET
  // =====================================================

  const budgetText =

    intent.budget !== null &&
    intent.budget !== undefined

      ? `Under ${formatCurrency(
          intent.budget
        )}`

      : "No budget specified";


  updateText(
    [
      "#requirementBudget",
      "[data-requirement='budget']"
    ],
    budgetText
  );


  // =====================================================
  // SYNC AI BUDGET WITH PRICE SLIDER
  // =====================================================

  if (
    intent.budget !== null &&
    intent.budget !== undefined
  ) {

    const priceSlider =
      $("#priceSlider");


    const priceValue =
      $("#priceValue");


    if (priceSlider) {

      const sliderMin =
        Number(
          priceSlider.min
        ) || 0;


      const sliderMax =
        Number(
          priceSlider.max
        ) || 150000;


      const budget =
        Number(
          intent.budget
        );


      const safeBudget =
        Math.min(
          Math.max(
            budget,
            sliderMin
          ),
          sliderMax
        );


      priceSlider.value =
        safeBudget;


      if (priceValue) {

        priceValue.textContent =
          formatCurrency(
            safeBudget
          );

      }


      appState.activeFilters.maxPrice =
        safeBudget;

    }

  }


  // =====================================================
  // FEATURES
  // =====================================================

  const features =

    Array.isArray(
      intent.features
    )

      ? intent.features

      : [];


  const featureText =

    features.length

      ? features
          .map(
            capitalize
          )
          .join(", ")

      : "No specific features";


  updateText(
    [
      "#requirementFeatures",
      "[data-requirement='features']"
    ],
    featureText
  );


  // =====================================================
  // DELIVERY
  // =====================================================

  const deliveryText =

    intent.delivery_pref !== null &&
    intent.delivery_pref !== undefined

      ? `Within ${intent.delivery_pref} days`

      : "No preference";


  updateText(
    [
      "#requirementDelivery",
      "[data-requirement='delivery']"
    ],
    deliveryText
  );


  appState.lastIntent =
    intent;

}


// =========================================================
// UPDATE TEXT
// =========================================================

function updateText(
  selectors,
  value
) {

  for (
    const selector of selectors
  ) {

    const element =
      $(selector);


    if (element) {

      element.textContent =
        value;


      return true;

    }

  }


  return false;

}


// =========================================================
// RENDER RECOMMENDATIONS
// =========================================================

function renderRecommendations(
  recommendation,
  intent
) {

  const container =
    getRecommendationContainer();


  if (!container) {

    console.warn(
      "⚠️ Recommendation container not found."
    );


    return;

  }


  const bestProduct =
    recommendation.bestProduct ||
    recommendation.best ||
    null;


  const alternatives =

    Array.isArray(
      recommendation.alternatives
    )

      ? recommendation.alternatives

      : [];


  const products = [];


  if (bestProduct) {

    products.push({

      ...bestProduct,

      _type:
        "best"

    });

  }


  alternatives.forEach(
    product => {

      products.push({

        ...product,

        _type:
          "alternative"

      });

    }
  );


  if (!products.length) {

    container.innerHTML = `

      <div class="empty-state">

        <h3>
          No matching products
        </h3>

        <p>
          Try changing your requirements.
        </p>

      </div>

    `;


    updateResultCount(
      0
    );


    return;

  }


  appState.displayedProducts =
    products;


  container.innerHTML =
    products
      .map(
        (
          product,
          index
        ) =>
          createProductCard(
            product,
            index,
            intent
          )
      )
      .join("");


  updateResultCount(
    products.length
  );


  setupProductInteractions();

}


// =========================================================
// CREATE PRODUCT CARD
// =========================================================

function createProductCard(
  product,
  index,
  intent
) {

  const isBest =
    product._type === "best" ||
    index === 0;


  const price =
    Number(
      product.price
    ) || 0;


  const originalPrice =
    Number(
      product.originalPrice ||
      product.original_price ||
      price
    );


  const discount =

    originalPrice > price

      ? Math.round(
          (
            (
              originalPrice -
              price
            ) /
            originalPrice
          ) * 100
        )

      : 0;


  const rating =
    Number(
      product.rating || 0
    );


  const delivery =
    product.deliveryDays ??
    product.delivery_days ??
    null;


  const productName =
    product.name ||
    "Recommended Laptop";


  const brand =
    product.brand ||
    "";


  const processor =
    product.processor ||
    "Performance Processor";


  const ram =

    product.ram !== undefined &&
    product.ram !== null

      ? `${product.ram}GB RAM`

      : "";


  const storage =

    product.storage !== undefined &&
    product.storage !== null

      ? `${product.storage}GB SSD`

      : "";


  const display =
    product.display ||
    "";


  const batteryValue =
    product.battery ??
    product.batteryScore ??
    null;


  const battery =

    batteryValue !== null

      ? `${batteryValue} Battery`

      : "";


  const reasons =

    Array.isArray(
      product.reasons
    )

      ? product.reasons

      : [];


  const useCases =

    Array.isArray(
      product.useCases
    )

      ? product.useCases

      : [];


  const tags = [

    ...useCases,

    ...(
      Array.isArray(
        product.features
      )

        ? product.features

        : []
    )

  ];


  const uniqueTags =
    [
      ...new Set(
        tags
      )
    ]
      .slice(
        0,
        4
      );


  const matchClass =

    isBest

      ? "best"

      : index === 1

        ? "good"

        : "bad";


  const matchText =

    isBest

      ? "Best Match"

      : index === 1

        ? "Good Option"

        : "Alternative";


  const laptopVisual =
    getLaptopVisual(
      product
    );


  return `

    <article
      class="
        product-card
        recommendation-card
      "
      data-product-id="${escapeHTML(
        String(
          product.id || ""
        )
      )}"
    >

      <!-- PRODUCT VISUAL -->

      <div class="product-visual">

        ${laptopVisual}

      </div>


      <!-- PRODUCT INFO -->

      <div class="product-info">

        <span class="match-label ${matchClass}">
          ${matchText}
        </span>


        <h3>
          ${escapeHTML(
            productName
          )}
        </h3>


        ${
          brand

            ? `

              <p
                style="
                  font-weight:600;
                  color:#555b72;
                  margin-bottom:3px;
                "
              >
                ${escapeHTML(
                  brand
                )}
              </p>

            `

            : ""

        }


        <div class="rating">

          <span class="stars">
            ${createStars(
              rating
            )}
          </span>

          <strong>
            ${rating.toFixed(1)}
          </strong>

          ${
            product.reviews

              ? `

                <span>
                  (${escapeHTML(
                    String(
                      product.reviews
                    )
                  )} reviews)
                </span>

              `

              : ""

          }

        </div>


        <p class="product-details">

          ${escapeHTML(
            processor
          )}

          ${
            ram
              ? ` | ${escapeHTML(
                  ram
                )}`
              : ""
          }

          ${
            storage
              ? ` | ${escapeHTML(
                  storage
                )}`
              : ""
          }

          ${
            display
              ? ` | ${escapeHTML(
                  display
                )}`
              : ""
          }

          ${
            battery
              ? ` | ${escapeHTML(
                  battery
                )}`
              : ""
          }

        </p>


        ${
          uniqueTags.length

            ? `

              <div class="product-specs">

                ${uniqueTags
                  .map(
                    tag => `

                      <span class="product-tag">

                        ${escapeHTML(
                          capitalize(
                            tag
                          )
                        )}

                      </span>

                    `
                  )
                  .join("")}

              </div>

            `

            : ""

        }

      </div>


      <!-- PRICE -->

      <div class="product-price">

        <strong>
          ${formatCurrency(
            price
          )}
        </strong>


        ${
          originalPrice > price

            ? `

              <span class="old-price">
                MRP ${formatCurrency(
                  originalPrice
                )}
              </span>

              <span class="discount">
                (${discount}% off)
              </span>

            `

            : ""

        }


        ${
          delivery !== null

            ? `

              <div class="delivery">

                🚚 Delivery in
                ${escapeHTML(
                  String(
                    delivery
                  )
                )}
                day${
                  delivery == 1
                    ? ""
                    : "s"
                }

              </div>

            `

            : ""

        }

      </div>


      <!-- DECISION -->

      ${createDecisionBox(
        product,
        index,
        reasons
      )}

    </article>

  `;

}


// =========================================================
// LAPTOP VISUAL
// =========================================================

function getLaptopVisual(
  product
) {

  if (
    typeof generateLaptopVisual ===
    "function"
  ) {

    try {

      const visual =
        generateLaptopVisual(
          product
        );


      if (visual) {

        return visual;

      }

    } catch (error) {

      console.warn(
        "⚠️ Laptop visual error:",
        error
      );

    }

  }


  return `

    <div
      style="
        display:flex;
        align-items:center;
        justify-content:center;
        width:100%;
        height:100%;
        font-size:48px;
      "
    >
      💻
    </div>

  `;

}


// =========================================================
// DECISION BOX
// =========================================================

function createDecisionBox(
  product,
  index,
  reasons
) {

  let decision =

    product.decision ||
    product.action ||
    "";


  decision =
    String(
      decision
    )
      .toUpperCase();


  if (!decision) {

    if (index === 0) {

      decision =
        "BUY";

    } else if (index === 1) {

      decision =
        "WAIT";

    } else {

      decision =
        "DON'T BUY";

    }

  }


  let type =
    "buy";


  if (
    decision.includes(
      "DON'T"
    ) ||
    decision.includes(
      "DONT"
    )
  ) {

    type =
      "dont-buy";

  } else if (
    decision.includes(
      "WAIT"
    )
  ) {

    type =
      "wait";

  }


  const explanation =

    product.reason ||

    (
      reasons.length

        ? reasons
            .slice(
              0,
              2
            )
            .join(
              ". "
            )

        : getDefaultDecisionText(
            type
          )
    );


  return `

    <div
      class="decision ${type}"
    >

      <div class="decision-title">
        Decision
      </div>


      <div class="decision-status">

        <span class="dot"></span>

        ${escapeHTML(
          decision
        )}

      </div>


      <p>
        ${escapeHTML(
          explanation
        )}
      </p>

      <button
        class="view-details"
        type="button"
        data-action="details"
        data-product-id="${escapeHTML(
          String(
            product.id ||
            product._id ||
            ""
          )
        )}"
      >
        View Details →
      </button>

    </div>

  `;

}


// =========================================================
// DEFAULT DECISION TEXT
// =========================================================

function getDefaultDecisionText(
  type
) {

  if (
    type === "buy"
  ) {

    return (
      "This product matches your requirements well."
    );

  }


  if (
    type === "wait"
  ) {

    return (
      "This product is good, but there may be a better deal."
    );

  }


  return (
    "This product does not match your requirements strongly enough."
  );

}


// =========================================================
// UPDATE OVERALL DECISION
// =========================================================

function updateDecision(
  decision
) {

  if (!decision) {

    return;

  }


  const action =

    String(
      decision.action ||
      ""
    )
      .toUpperCase();


  const reason =
    decision.reason ||
    "";


  updateText(
    [
      "#overallDecision",
      "[data-overall-decision]"
    ],
    action ||
    "RECOMMENDED"
  );


  updateText(
    [
      "#overallReason",
      "[data-overall-reason]"
    ],
    reason
  );


  console.log(
    "🎯 Overall decision:",
    action
  );

}


// =========================================================
// PRODUCT INTERACTIONS
// =========================================================

function setupProductInteractions() {

  // Prevent registering the global listener more than once
  if (document.body.dataset.productInteractionsBound === "true") {
    return;
  }

  document.body.dataset.productInteractionsBound = "true";


  document.addEventListener(
    "click",
    function (event) {

      const button =
        event.target.closest(
          "[data-action='details']"
        );


      // Not a View Details button
      if (!button) {
        return;
      }


      event.preventDefault();
      event.stopPropagation();


      console.log(
        "🔍 View Details clicked:",
        button.dataset.productId
      );


      showProductDetails(button);

    }
  );

}


// =========================================================
// PRODUCT DETAILS
// =========================================================

function showProductDetails(button) {

  let productId = "";


  // =====================================================
  // GET PRODUCT ID
  // =====================================================

  if (typeof button === "string") {

    productId = button;

  } else {

    productId =
      button?.dataset?.productId ||
      button
        ?.closest(".product-card")
        ?.dataset?.productId ||
      "";

  }


  console.log(
    "🆔 Product ID:",
    productId
  );


  // =====================================================
  // VALIDATE ID
  // =====================================================

  if (!productId) {

    console.error(
      "❌ View Details: Product ID is missing.",
      button
    );

    return;

  }


  // =====================================================
  // FIND PRODUCT
  // =====================================================

  const allProducts = [

    ...(Array.isArray(appState.displayedProducts)
      ? appState.displayedProducts
      : []),

    ...(Array.isArray(appState.products)
      ? appState.products
      : [])

  ];


  const product =
    allProducts.find(
      p => {

        const id =
          p?.id ??
          p?._id ??
          "";

        return (
          String(id) ===
          String(productId)
        );

      }
    );


  // =====================================================
  // PRODUCT NOT FOUND
  // =====================================================

  if (!product) {

    console.error(
      "❌ Product not found:",
      productId
    );

    console.log(
      "Available products:",
      allProducts
    );

    return;

  }


  // =====================================================
  // SAVE SELECTED PRODUCT
  // =====================================================

  appState.selectedProduct =
    product;


  console.log(
    "✅ Opening product details:",
    product
  );


  // =====================================================
  // OPEN MODAL
  // =====================================================

  createProductModal(
    product
  );

}


// =========================================================
// CREATE PRODUCT MODAL
// =========================================================

function createProductModal(product) {

  // -----------------------------------------------------
  // REMOVE ANY EXISTING MODAL
  // -----------------------------------------------------

  removeProductModal();


  // -----------------------------------------------------
  // SAFE PRODUCT VALUES
  // -----------------------------------------------------

  const price =
    Number(product?.price) || 0;

  const originalPrice =
    Number(
      product?.originalPrice ??
      product?.original_price ??
      price
    );

  const delivery =
    product?.deliveryDays ??
    product?.delivery_days ??
    null;

  const rating =
    Number(product?.rating) || 0;


  // -----------------------------------------------------
  // CREATE MODAL
  // -----------------------------------------------------

  const modal =
    document.createElement("div");

  modal.className =
    "product-modal-overlay";


  // -----------------------------------------------------
  // MODAL HTML
  // -----------------------------------------------------

  modal.innerHTML = `

    <div
      class="product-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Product details"
    >

      <button
        type="button"
        class="product-modal-close"
        aria-label="Close product details"
      >
        ×
      </button>


      <div class="product-modal-visual">

        ${getLaptopVisual(product)}

      </div>


      <div class="product-modal-content">

        <span class="match-label best">
          Product Details
        </span>


        <h2>
          ${escapeHTML(
            product?.name ||
            "Laptop"
          )}
        </h2>


        <p class="modal-brand">
          ${escapeHTML(
            product?.brand ||
            "AI Shopping Agent"
          )}
        </p>


        <div class="rating">

          <span class="stars">
            ${createStars(rating)}
          </span>

          <strong>
            ${rating.toFixed(1)}
          </strong>

        </div>


        <div class="modal-price">

          <strong>
            ${formatCurrency(price)}
          </strong>

          ${
            originalPrice > price
              ? `
                <span>
                  MRP ${formatCurrency(originalPrice)}
                </span>
              `
              : ""
          }

        </div>


        <div class="modal-specs">

          <div>
            <strong>
              Processor
            </strong>

            <span>
              ${escapeHTML(
                product?.processor ||
                "N/A"
              )}
            </span>
          </div>


          <div>
            <strong>
              RAM
            </strong>

            <span>
              ${
                product?.ram !== undefined &&
                product?.ram !== null
                  ? escapeHTML(
                      String(product.ram)
                    ) + "GB"
                  : "N/A"
              }
            </span>
          </div>


          <div>
            <strong>
              Storage
            </strong>

            <span>
              ${
                product?.storage !== undefined &&
                product?.storage !== null
                  ? escapeHTML(
                      String(product.storage)
                    ) + "GB SSD"
                  : "N/A"
              }
            </span>
          </div>


          <div>
            <strong>
              Display
            </strong>

            <span>
              ${escapeHTML(
                product?.display ||
                "N/A"
              )}
            </span>
          </div>


          <div>
            <strong>
              Battery
            </strong>

            <span>
              ${
                product?.batteryScore !== undefined &&
                product?.batteryScore !== null
                  ? escapeHTML(
                      String(
                        product.batteryScore
                      )
                    ) + "/100"
                  : product?.battery
                    ? escapeHTML(
                        String(
                          product.battery
                        )
                      )
                    : "N/A"
              }
            </span>
          </div>


          <div>
            <strong>
              Delivery
            </strong>

            <span>
              ${
                delivery !== null
                  ? `Within ${delivery} day${
                      Number(delivery) === 1
                        ? ""
                        : "s"
                    }`
                  : "No preference"
              }
            </span>
          </div>

        </div>


        ${
          Array.isArray(product?.useCases) &&
          product.useCases.length
            ? `
              <div class="modal-usecases">

                <strong>
                  Best For
                </strong>

                <div class="modal-tags">

                  ${product.useCases
                    .map(
                      useCase => `
                        <span class="product-tag">
                          ${escapeHTML(
                            String(useCase)
                          )}
                        </span>
                      `
                    )
                    .join("")
                  }

                </div>

              </div>
            `
            : ""
        }


        <div class="modal-actions">

          <button
            type="button"
            class="add-to-cart-button"
            data-add-to-cart="${escapeHTML(
              String(product?.id || "")
            )}"
          >
            🛒 Add to Cart
          </button>

          <button
            type="button"
            class="details-button"
            data-modal-close
          >
            Close
          </button>

        </div>

      </div>

    </div>

  `;


  document.body.appendChild(modal);


  const closeButton =
    modal.querySelector(
      ".product-modal-close"
    );

  const closeAction =
    modal.querySelector(
      "[data-modal-close]"
    );


  closeButton?.addEventListener(
    "click",
    removeProductModal
  );


  closeAction?.addEventListener(
    "click",
    removeProductModal
  );


  modal.addEventListener(
    "click",
    event => {

      if (
        event.target === modal
      ) {

        removeProductModal();

      }

    }
  );


  document.addEventListener(
    "keydown",
    handleModalEscape
  );

}


// =========================================================
// CLOSE MODAL
// =========================================================

function handleModalEscape(
  event
) {

  if (
    event.key ===
    "Escape"
  ) {

    removeProductModal();

  }

}


// =========================================================
// REMOVE MODAL
// =========================================================

function removeProductModal() {

  const modal =
    $(".product-modal-overlay");


  if (modal) {

    modal.remove();

  }


  document.removeEventListener(
    "keydown",
    handleModalEscape
  );

}


// =========================================================
// RATING FILTER
// =========================================================

function setupRatingFilter() {

  const buttons =
    $all(
      "#ratingFilter button"
    );


  if (!buttons.length) {

    return;

  }


  buttons.forEach(
    button => {

      button.addEventListener(
        "click",
        () => {

          const selected =
            Number(
              button.dataset.rating
            );


          const wasActive =
            button.classList.contains(
              "active"
            );


          buttons.forEach(
            btn => {

              const rating =
                Number(
                  btn.dataset.rating
                );


              btn.classList.toggle(
                "active",
                !wasActive &&
                rating <=
                  selected
              );

            }
          );


          appState.activeFilters.minRating =
            wasActive
              ? null
              : selected;


          applyFilters();

        }
      );

    }
  );

}


// =========================================================
// PRICE SLIDER
// =========================================================

function setupPriceSlider() {

  const slider =
    $("#priceSlider");


  const display =
    $("#priceValue");


  if (!slider) {

    console.warn(
      "⚠️ Price slider not found"
    );


    return;

  }


  function updatePriceDisplay() {

    const value =
      Number(
        slider.value
      );


    if (display) {

      display.textContent =
        formatCurrency(
          value
        );

    }

  }


  slider.addEventListener(
    "input",
    updatePriceDisplay
  );


  slider.addEventListener(
    "change",
    () => {

      console.log(
        "💰 Max price changed to:",
        Number(
          slider.value
        )
      );

    }
  );


  updatePriceDisplay();

}


// =========================================================
// FILTER BUTTON EVENTS
// =========================================================

function setupFilterButtons() {

  const applyButton =
    $("#applyFilters");


  const resetButton =
    $("#resetFilters");


  const useCase =
    $("#useCase");


  const delivery =
    $("#deliveryDays");


  if (applyButton) {

    applyButton.addEventListener(
      "click",
      applyFilters
    );

  }


  if (resetButton) {

    resetButton.addEventListener(
      "click",
      resetFilters
    );

  }


  if (useCase) {

    useCase.addEventListener(
      "change",
      () => {

        const filters =
          getFilterValues();


        updateRequirementsFromFilters(
          filters
        );


        console.log(
          "🎯 Use case changed:",
          useCase.value
        );

      }
    );

  }


  if (delivery) {

    delivery.addEventListener(
      "change",
      () => {

        const filters =
          getFilterValues();


        updateRequirementsFromFilters(
          filters
        );


        console.log(
          "🚚 Delivery preference changed:",
          delivery.value
        );

      }
    );

  }

}


// =========================================================
// GET FILTER VALUES
// =========================================================

function getFilterValues() {

  const priceSlider =
    $("#priceSlider");


  const activeRating =
    $("#ratingFilter button.active");


  const useCase =
    $("#useCase");


  const delivery =
    $("#deliveryDays");


  return {

    maxPrice:

      priceSlider

        ? Number(
            priceSlider.value
          )

        : null,


    minRating:

      activeRating

        ? Number(
            activeRating.dataset.rating
          )

        : null,


    useCase:

      useCase?.value ||
      null,


    maxDeliveryDays:

      delivery &&
      delivery.value !== ""

        ? Number(
            delivery.value
          )

        : null

  };

}


// =========================================================
// APPLY FILTERS
// =========================================================

async function applyFilters() {

  const filters =
    getFilterValues();


  appState.activeFilters =
    filters;


  console.log(
    "🎚️ Applying filters:",
    filters
  );


  const container =
    getRecommendationContainer();


  if (container) {

    container.innerHTML = `

      <div class="loading">

        <div class="spinner"></div>

        <span>
          Applying your filters...
        </span>

      </div>

    `;

  }


  try {

    if (
      !readAuthToken()
    ) {

      throw new Error(
        "Please login to apply filters."
      );

    }


    const response =
      await apiFetch(
        `${API_BASE}/products/search`,
        {

          method: "POST",

          body:
            JSON.stringify({

              maxPrice:
                filters.maxPrice,

              minRating:
                filters.minRating,

              useCase:
                filters.useCase,

              maxDeliveryDays:
                filters.maxDeliveryDays

            })

        }
      );


    const data =
      await getJSON(
        response
      );


    if (
      !response.ok ||
      !data.success
    ) {

      throw new Error(
        data.message ||
        data.error ||
        "Filter failed."
      );

    }


    appState.products =

      Array.isArray(
        data.products
      )

        ? data.products

        : [];


    renderProductResults(
      appState.products
    );


    updateRequirementsFromFilters(
      filters
    );


    showToast(
      `${appState.products.length} product${
        appState.products.length === 1
          ? ""
          : "s"
      } found`
    );


  } catch (error) {

    console.error(
      "❌ Filter error:",
      error
    );


    showError(
      error.message
    );

  }

}


// =========================================================
// UPDATE REQUIREMENTS FROM FILTERS
// =========================================================

function updateRequirementsFromFilters(
  filters
) {

  if (!filters) {

    return;

  }


  updateText(
    [
      "#requirementCategory",
      "[data-requirement='category']"
    ],
    "Laptop"
  );


  const maxPrice =

    filters.maxPrice !== null &&
    filters.maxPrice !== undefined

      ? Number(
          filters.maxPrice
        )

      : null;


  const budgetText =

    maxPrice !== null

      ? `Under ${formatCurrency(
          maxPrice
        )}`

      : "No budget specified";


  updateText(
    [
      "#requirementBudget",
      "[data-requirement='budget']"
    ],
    budgetText
  );


  const features = [];


  if (
    filters.useCase
  ) {

    features.push(
      capitalize(
        filters.useCase
      )
    );

  }


  const featureText =

    features.length

      ? features.join(
          ", "
        )

      : "No specific features";


  updateText(
    [
      "#requirementFeatures",
      "[data-requirement='features']"
    ],
    featureText
  );


  const delivery =

    filters.maxDeliveryDays !== null &&
    filters.maxDeliveryDays !== undefined

      ? Number(
          filters.maxDeliveryDays
        )

      : null;


  const deliveryText =

    delivery !== null

      ? `Within ${delivery} days`

      : "No preference";


  updateText(
    [
      "#requirementDelivery",
      "[data-requirement='delivery']"
    ],
    deliveryText
  );


  console.log(
    "🎯 Requirements updated from filters:",
    filters
  );

}


// =========================================================
// RENDER FILTERED PRODUCTS
// =========================================================

function renderProductResults(
  products
) {

  const container =
    getRecommendationContainer();


  if (!container) {

    return;

  }


  if (
    !Array.isArray(
      products
    ) ||
    products.length === 0
  ) {

    appState.displayedProducts =
      [];


    container.innerHTML = `

      <div class="empty-state">

        <h3>
          No products found
        </h3>

        <p>
          Try increasing the price,
          lowering the rating,
          or changing your filters.
        </p>

      </div>

    `;


    updateResultCount(
      0
    );


    return;

  }


  appState.displayedProducts =
    products;


  container.innerHTML =
    products
      .map(
        (
          product,
          index
        ) =>
          createProductCard(
            {
              ...product,

              _type:
                index === 0
                  ? "best"
                  : "alternative"

            },

            index,

            appState.lastIntent
          )
      )
      .join("");


  updateResultCount(
    products.length
  );


  setupProductInteractions();


  updatePriceInsights(
    products[0]
  );

}


// =========================================================
// RESET FILTERS
// =========================================================

function resetFilters() {

  const priceSlider =
    $("#priceSlider");


  const priceValue =
    $("#priceValue");


  const resetPrice =
    70000;


  if (priceSlider) {

    priceSlider.value =
      resetPrice;

  }


  if (priceValue) {

    priceValue.textContent =
      formatCurrency(
        resetPrice
      );

  }


  $all(
    "#ratingFilter button"
  ).forEach(
    button => {

      button.classList.remove(
        "active"
      );

    }
  );


  const useCase =
    $("#useCase");


  if (useCase) {

    useCase.value =
      "";

  }


  const delivery =
    $("#deliveryDays");


  if (delivery) {

    delivery.value =
      "";

  }


  appState.activeFilters = {

    maxPrice:
      resetPrice,

    minRating:
      null,

    useCase:
      "",

    maxDeliveryDays:
      null

  };


  updateRequirementsFromFilters(
    appState.activeFilters
  );


  showToast(
    "🔄 Filters reset"
  );


  loadAllProducts();

}


// =========================================================
// LOAD ALL PRODUCTS
// =========================================================

async function loadAllProducts(
  silent = false
) {

  if (
    appState.isLoadingProducts
  ) {

    return;

  }


  const container =
    getRecommendationContainer();


  if (!container) {

    return;

  }


  appState.isLoadingProducts =
    true;


  if (!silent) {

    container.innerHTML = `

      <div class="loading">

        <div class="spinner"></div>

        <span>
          Loading products...
        </span>

      </div>

    `;

  }


  try {

    if (
      !readAuthToken()
    ) {

      if (!silent) {

        throw new Error(
          "Please login to load products."
        );

      }


      return;

    }


    const response =
      await apiFetch(
        `${API_BASE}/products`
      );


    const data =
      await getJSON(
        response
      );


    if (
      !response.ok ||
      !data.success
    ) {

      throw new Error(
        data.message ||
        data.error ||
        "Unable to load products."
      );

    }


    appState.products =

      Array.isArray(
        data.products
      )

        ? data.products

        : [];


    console.log(
      `📦 Loaded ${appState.products.length} products`
    );


    // -----------------------------------------------------
    // DISPLAY FILTERED BACKEND PRODUCTS
    // -----------------------------------------------------

    if (
      appState.products.length === 0
    ) {

      container.innerHTML = `

        <div class="loading">

          <span>
            No products available.
          </span>

        </div>

      `;

      return;

    }


    /* =====================================================
       APPLY CURRENT AI REQUIREMENTS
       ===================================================== */

    const intent =
      appState.lastIntent || {};

    const filters =
      appState.activeFilters || {};


    /* -----------------------------------------------------
       BUDGET
       ----------------------------------------------------- */

    const intentBudget =
      Number(intent.budget);

    const filterBudget =
      Number(filters.maxPrice);

    let maxBudget = null;


    if (
      Number.isFinite(intentBudget) &&
      intentBudget > 0
    ) {

      maxBudget =
        intentBudget;

    } else if (
      Number.isFinite(filterBudget) &&
      filterBudget > 0
    ) {

      maxBudget =
        filterBudget;

    }


    /* -----------------------------------------------------
       DELIVERY
       ----------------------------------------------------- */

    const intentDelivery =
      Number(intent.delivery_pref);

    const filterDelivery =
      Number(filters.maxDeliveryDays);

    let maxDeliveryDays = null;


    if (
      Number.isFinite(intentDelivery) &&
      intentDelivery > 0
    ) {

      maxDeliveryDays =
        intentDelivery;

    } else if (
      Number.isFinite(filterDelivery) &&
      filterDelivery > 0
    ) {

      maxDeliveryDays =
        filterDelivery;

    }


    /* -----------------------------------------------------
       USE CASE
       ----------------------------------------------------- */

    const requestedUseCase =
      String(
        intent.use_case || ""
      )
        .toLowerCase()
        .trim();


    /* -----------------------------------------------------
       FEATURES
       ----------------------------------------------------- */

    const requestedFeatures =
      Array.isArray(intent.features)
        ? intent.features.map(
            feature =>
              String(feature).toLowerCase()
          )
        : [];


    /* =====================================================
       FILTER PRODUCTS
       ===================================================== */

    let filteredProducts =
      appState.products.filter(
        product => {

          const price =
            Number(
              product?.price || 0
            );


          const deliveryDays =
            Number(
              product?.deliveryDays ??
              product?.delivery_days ??
              0
            );


          /* -------------------------------
             HARD BUDGET FILTER
             ------------------------------- */

          if (
            maxBudget !== null &&
            price > maxBudget
          ) {

            return false;

          }


          /* -------------------------------
             HARD DELIVERY FILTER
             ------------------------------- */

          if (
            maxDeliveryDays !== null &&
            deliveryDays > 0 &&
            deliveryDays > maxDeliveryDays
          ) {

            return false;

          }


          return true;

        }
      );


    /* =====================================================
       IF AI REQUIREMENTS ARE ACTIVE,
       RANK PRODUCTS BY RELEVANCE
       ===================================================== */

    if (
      requestedUseCase ||
      requestedFeatures.length > 0
    ) {

      filteredProducts =
        filteredProducts
          .map(
            product => {

              let score = 0;


              const productUseCases =
                Array.isArray(
                  product?.useCases
                )
                  ? product.useCases.map(
                      value =>
                        String(
                          value
                        ).toLowerCase()
                    )
                  : [];


              /* -------------------------------
                 USE CASE MATCH
                 ------------------------------- */

              if (
                requestedUseCase &&
                productUseCases.some(
                  useCase =>
                    useCase.includes(
                      requestedUseCase
                    ) ||
                    requestedUseCase.includes(
                      useCase
                    )
                )
              ) {

                score += 5;

              }


              /* -------------------------------
                 FEATURE MATCHING
                 ------------------------------- */

              requestedFeatures.forEach(
                feature => {

                  if (
                    feature.includes(
                      "gaming"
                    ) &&
                    (
                      productUseCases.includes(
                        "gaming"
                      ) ||
                      Number(
                        product?.gpuScore
                      ) >= 70
                    )
                  ) {

                    score += 4;

                  }


                  if (
                    feature.includes(
                      "coding"
                    ) &&
                    (
                      productUseCases.includes(
                        "coding"
                      ) ||
                      productUseCases.includes(
                        "office"
                      ) ||
                      productUseCases.includes(
                        "student"
                      )
                    )
                  ) {

                    score += 4;

                  }


                  if (
                    feature.includes(
                      "office"
                    ) &&
                    productUseCases.includes(
                      "office"
                    )
                  ) {

                    score += 3;

                  }


                  if (
                    feature.includes(
                      "student"
                    ) &&
                    productUseCases.includes(
                      "student"
                    )
                  ) {

                    score += 3;

                  }


                  if (
                    feature.includes(
                      "creator"
                    ) &&
                    productUseCases.includes(
                      "creator"
                    )
                  ) {

                    score += 3;

                  }


                  if (
                    feature.includes(
                      "battery"
                    ) &&
                    Number(
                      product?.batteryScore
                    ) >= 80
                  ) {

                    score += 4;

                  }


                  if (
                    (
                      feature.includes(
                        "refresh"
                      ) ||
                      feature.includes(
                        "120"
                      ) ||
                      feature.includes(
                        "144"
                      )
                    ) &&
                    Number(
                      product?.refreshRate
                    ) >= 120
                  ) {

                    score += 3;

                  }


                  if (
                    (
                      feature.includes(
                        "storage"
                      ) ||
                      feature.includes(
                        "ssd"
                      )
                    ) &&
                    Number(
                      product?.storage
                    ) >= 1000
                  ) {

                    score += 3;

                  }


                  if (
                    (
                      feature.includes(
                        "lightweight"
                      ) ||
                      feature.includes(
                        "light"
                      )
                    ) &&
                    Number(
                      product?.weight
                    ) <= 1.6
                  ) {

                    score += 3;

                  }

                }
              );


              return {
                product,
                score
              };

            }
          )
          .sort(
            (
              a,
              b
            ) => {

              if (
                b.score !==
                a.score
              ) {

                return (
                  b.score -
                  a.score
                );

              }


              const ratingA =
                Number(
                  a.product?.rating ||
                  0
                );


              const ratingB =
                Number(
                  b.product?.rating ||
                  0
                );


              if (
                ratingB !==
                ratingA
              ) {

                return (
                  ratingB -
                  ratingA
                );

              }


              return (
                Number(
                  a.product?.price ||
                  0
                ) -
                Number(
                  b.product?.price ||
                  0
                )
              );

            }
          )
          .map(
            item =>
              item.product
          );

    }


    /* =====================================================
       FALLBACK
       ===================================================== */

    if (
      filteredProducts.length === 0
    ) {

      container.innerHTML = `

        <div class="loading">

          <span>
            No laptops match your current requirements.
          </span>

        </div>

      `;

      return;

    }


    /* =====================================================
       DISPLAY RECOMMENDATIONS
       ===================================================== */

    appState.displayedProducts =
      filteredProducts;


    renderProductResults(
      filteredProducts
    );


  } catch (error) {

    console.error(
      "❌ Product loading error:",
      error
    );


    if (!silent) {

      showError(
        error.message
      );

    }

  } finally {

    appState.isLoadingProducts =
      false;

  }

}


// =========================================================
// UPDATE RESULT COUNT
// =========================================================

function updateResultCount(
  count = null
) {

  const element =
    $("#resultCount");


  if (!element) {

    return;

  }


  if (
    count === null
  ) {

    const container =
      getRecommendationContainer();


    count =
      container

        ? container.querySelectorAll(
            ".product-card"
          ).length

        : 0;

  }


  element.textContent =
    `${count} product${
      Number(
        count
      ) === 1
        ? ""
        : "s"
    }`;

}


// =========================================================
// PRICE INSIGHTS
// =========================================================

function updatePriceInsights(
  product
) {

  if (!product) {

    return;

  }


  const history =
    Array.isArray(
      product.priceHistory
    )

      ? product.priceHistory

      : [];


  const insightCard =
    $(".price-insights");


  if (!insightCard) {

    return;

  }


  const text =
    insightCard.querySelector(
      "p"
    );


  const button =
    insightCard.querySelector(
      ".text-button"
    );


  if (
    history.length >= 2
  ) {

    const previous =
      Number(
        history[
          history.length - 2
        ]
      );


    const current =
      Number(
        history[
          history.length - 1
        ]
      );


    let trend =
      "stable";


    if (
      current < previous
    ) {

      trend =
        "falling";

    } else if (
      current > previous
    ) {

      trend =
        "rising";

    }


    if (text) {

      if (
        trend === "falling"
      ) {

        text.innerHTML =
          `Prices are currently <strong>falling</strong> for ${escapeHTML(
            product.name ||
            "this laptop"
          )}.`;

      } else if (
        trend === "rising"
      ) {

        text.innerHTML =
          `Prices are currently <strong>rising</strong> for ${escapeHTML(
            product.name ||
            "this laptop"
          )}.`;

      } else {

        text.innerHTML =
          `Prices are currently <strong>stable</strong> for ${escapeHTML(
            product.name ||
            "this laptop"
          )}.`;

      }

    }


    updatePriceChart(
      history
    );

  }


  if (button) {

    button.onclick =
      () => {

        showPriceHistory(
          product
        );

      };

  }

}


// =========================================================
// UPDATE PRICE CHART
// =========================================================

function updatePriceChart(
  history
) {

  const polyline =
    $(".mini-chart polyline");


  if (
    !polyline ||
    !history.length
  ) {

    return;

  }


  const values =
    history.map(
      Number
    );


  const min =
    Math.min(
      ...values
    );


  const max =
    Math.max(
      ...values
    );


  const range =
    max - min || 1;


  const width =
    300;


  const height =
    100;


  const points =
    values
      .map(
        (
          value,
          index
        ) => {

          const x =

            values.length === 1

              ? 0

              : (
                  index /
                  (
                    values.length - 1
                  )
                ) *
                width;


          const y =

            height -

            (
              (
                value -
                min
              ) /
              range
            ) *
            70 -

            15;


          return `${x},${y}`;

        }
      )
      .join(
        " "
      );


  polyline.setAttribute(
    "points",
    points
  );

}


// =========================================================
// PRICE HISTORY
// =========================================================

function showPriceHistory(product) {

  const history =
    Array.isArray(product?.priceHistory)
      ? product.priceHistory.map(Number).filter(Number.isFinite)
      : [];


  if (!history.length) {

    showToast(
      "No price history available."
    );

    return;

  }


  const existing =
    document.querySelector(
      ".price-history-modal-overlay"
    );


  if (existing) {

    existing.remove();

  }


  const current =
    history[history.length - 1];


  const lowest =
    Math.min(...history);


  const highest =
    Math.max(...history);


  const average =
    history.reduce(
      (sum, value) =>
        sum + value,
      0
    ) / history.length;


  const first =
    history[0];


  let trend =
    "Stable";


  if (current < first) {

    trend =
      "Falling";

  } else if (current > first) {

    trend =
      "Rising";

  }


  const chartPoints =
    createPriceHistoryPoints(
      history
    );


  const labels = [
    "Earlier",
    "Previous",
    "Recent",
    "Current"
  ];


  const rows =
    history
      .map(
        (
          price,
          index
        ) => `

          <div class="price-history-row">

            <span>
              ${
                labels[index] ||
                `Point ${index + 1}`
              }
            </span>

            <strong>
              ${formatCurrency(price)}
            </strong>

          </div>

        `
      )
      .join("");


  const modal =
    document.createElement(
      "div"
    );


  modal.className =
    "price-history-modal-overlay";


  modal.innerHTML = `

    <div
      class="price-history-modal"
      role="dialog"
      aria-modal="true"
    >

      <button
        type="button"
        class="price-history-close"
        aria-label="Close"
      >
        ×
      </button>


      <div class="price-history-header">

        <span class="match-label best">
          Price Tracker
        </span>

        <h2>
          ${escapeHTML(
            product?.name ||
            "Product"
          )}
        </h2>

        <p>
          Historical price analysis
        </p>

      </div>


      <div class="price-history-current">

        <span>
          Current Price
        </span>

        <strong>
          ${formatCurrency(current)}
        </strong>

      </div>


      <div class="price-history-stats">

        <div>

          <span>
            Lowest
          </span>

          <strong>
            ${formatCurrency(lowest)}
          </strong>

        </div>


        <div>

          <span>
            Highest
          </span>

          <strong>
            ${formatCurrency(highest)}
          </strong>

        </div>


        <div>

          <span>
            Average
          </span>

          <strong>
            ${formatCurrency(average)}
          </strong>

        </div>


        <div>

          <span>
            Trend
          </span>

          <strong>
            ${trend}
          </strong>

        </div>

      </div>


      <div class="price-history-chart">

        <div class="price-history-chart-title">
          Price Movement
        </div>

        <svg
          viewBox="0 0 300 120"
          preserveAspectRatio="none"
        >

          <polyline
            points="${chartPoints}"
            fill="none"
            stroke="currentColor"
            stroke-width="4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />

        </svg>

      </div>


      <div class="price-history-list">

        <div class="price-history-list-title">
          Recorded Prices
        </div>

        ${rows}

      </div>


      <div class="price-history-insight">

        <strong>
          AI Price Insight
        </strong>

        <p>
          ${
            trend === "Falling"

              ? "The price is currently lower than the earliest recorded price. This may be a good time to consider buying."

              : trend === "Rising"

                ? "The price is currently higher than the earliest recorded price. Consider waiting for a better deal."

                : "The price has remained stable compared with the earliest recorded price."
          }
        </p>

      </div>


      <div class="price-history-actions">

        <button
          type="button"
          class="details-button"
          data-price-history-close
        >
          Close
        </button>

      </div>

    </div>

  `;


  document.body.appendChild(
    modal
  );


  modal
    .querySelector(
      ".price-history-close"
    )
    ?.addEventListener(
      "click",
      () => {

        modal.remove();

      }
    );


  modal
    .querySelector(
      "[data-price-history-close]"
    )
    ?.addEventListener(
      "click",
      () => {

        modal.remove();

      }
    );


  modal.addEventListener(
    "click",
    event => {

      if (
        event.target === modal
      ) {

        modal.remove();

      }

    }
  );


  function closeWithEscape(event) {

    if (
      event.key === "Escape"
    ) {

      modal.remove();

      document.removeEventListener(
        "keydown",
        closeWithEscape
      );

    }

  }


  document.addEventListener(
    "keydown",
    closeWithEscape
  );

}


// =========================================================
// CREATE PRICE HISTORY CHART POINTS
// =========================================================

function createPriceHistoryPoints(
  values
) {

  if (
    !Array.isArray(values) ||
    !values.length
  ) {

    return "";

  }


  const width = 300;
  const height = 120;

  const paddingX = 10;
  const paddingY = 20;


  const min =
    Math.min(...values);


  const max =
    Math.max(...values);


  const range =
    max - min || 1;


  return values
    .map(
      (
        value,
        index
      ) => {

        const x =

          values.length === 1

            ? width / 2

            : paddingX +
              (
                index /
                (
                  values.length - 1
                )
              ) *
              (
                width -
                paddingX * 2
              );


        const y =

          height -
          paddingY -
          (
            (
              value -
              min
            ) /
            range
          ) *
          (
            height -
            paddingY * 2
          );


        return `${x},${y}`;

      }
    )
    .join(" ");

}


// =========================================================
// NAVIGATION
// =========================================================

function setupNavigation() {

  const navItems =
    $all(
      ".nav-item"
    );


  navItems.forEach(
    item => {

      item.addEventListener(
        "click",
        event => {

          event.preventDefault();


          navItems.forEach(
            nav =>
              nav.classList.remove(
                "active"
              )
          );


          item.classList.add(
            "active"
          );


          const label =

            item
              .querySelector(
                "span:last-child"
              )
              ?.textContent
              ?.trim() ||

            "Home";


          handleNavigation(
            label
          );

        }
      );

    }
  );

}


// =========================================================
// HANDLE NAVIGATION
// =========================================================

function handleNavigation(
  section
) {

  const normalized =
    section.toLowerCase();


  if (
    normalized ===
    "home"
  ) {

    scrollToTop();

    return;

  }


  if (
    normalized ===
    "search"
  ) {

    if (searchInput) {

      searchInput.focus();


      searchInput.scrollIntoView({
        behavior:
          "smooth",
        block:
          "center"
      });

    }


    return;

  }


  if (
    normalized ===
    "recommendations"
  ) {

    const section =
      $(".recommendations-section");


    section?.scrollIntoView({
      behavior:
        "smooth",
      block:
        "start"
    });


    return;

  }


  if (
    normalized ===
    "price tracker"
  ) {

    const card =
      $(".price-insights");


    card?.scrollIntoView({
      behavior:
        "smooth",
      block:
        "center"
    });


    showToast(
      "📈 Price Tracker"
    );


    return;

  }


  if (
    normalized ===
    "alerts"
  ) {

    showToast(
      "🔔 Alerts are ready for price changes."
    );


    return;

  }


  if (
    normalized ===
    "history"
  ) {

    showToast(

      appState.lastSearch

        ? `Last search: ${appState.lastSearch}`

        : "No search history yet."

    );


    return;

  }


  if (
    normalized ===
    "settings"
  ) {

    showToast(
      "⚙️ Settings panel coming next."
    );


    return;

  }

}


// =========================================================
// SCROLL TO TOP
// =========================================================

function scrollToTop() {

  window.scrollTo({

    top:
      0,

    behavior:
      "smooth"

  });

}


// =========================================================
// RESET SEARCH
// =========================================================

function resetSearch() {

  if (searchInput) {

    searchInput.value =
      "";

  }


  appState.lastSearch =
    "";


  appState.lastIntent =
    null;


  updateText(
    [
      "#requirementCategory",
      "[data-requirement='category']"
    ],
    "Laptop"
  );


  updateText(
    [
      "#requirementBudget",
      "[data-requirement='budget']"
    ],
    "No budget specified"
  );


  updateText(
    [
      "#requirementFeatures",
      "[data-requirement='features']"
    ],
    "No specific features"
  );


  updateText(
    [
      "#requirementDelivery",
      "[data-requirement='delivery']"
    ],
    "No preference"
  );


  loadAllProducts();


  showToast(
    "🔍 Search cleared"
  );

}


// =========================================================
// STARS
// =========================================================

function createStars(
  rating
) {

  const rounded =
    Math.round(
      Number(
        rating
      ) || 0
    );


  let stars =
    "";


  for (
    let i = 1;
    i <= 5;
    i++
  ) {

    stars +=

      i <= rounded

        ? "★"

        : "☆";

  }


  return stars;

}


// =========================================================
// CURRENCY
// =========================================================

function formatCurrency(
  amount
) {

  const number =
    Number(
      amount
    );


  if (
    Number.isNaN(
      number
    )
  ) {

    return "₹0";

  }


  return new Intl.NumberFormat(
    "en-IN",
    {

      style:
        "currency",

      currency:
        "INR",

      maximumFractionDigits:
        0

    }
  ).format(
    number
  );

}


// =========================================================
// CAPITALIZE
// =========================================================

function capitalize(
  value
) {

  if (!value) {

    return "";

  }


  return String(
    value
  )

    .replace(
      /[-_]/g,
      " "
    )

    .replace(
      /\b\w/g,
      letter =>
        letter.toUpperCase()
    );

}


// =========================================================
// ESCAPE HTML
// =========================================================

function escapeHTML(
  value
) {

  return String(
    value ?? ""
  )

    .replace(
      /&/g,
      "&amp;"
    )

    .replace(
      /</g,
      "&lt;"
    )

    .replace(
      />/g,
      "&gt;"
    )

    .replace(
      /"/g,
      "&quot;"
    )

    .replace(
      /'/g,
      "&#039;"
    );

}


// =========================================================
// TOAST
// =========================================================

function showToast(
  message
) {

  let toast =
    $(".toast");


  if (!toast) {

    toast =
      document.createElement(
        "div"
      );


    toast.className =
      "toast";


    document.body.appendChild(
      toast
    );

  }


  toast.textContent =
    message;


  toast.style.display =
    "block";


  clearTimeout(
    toast._timer
  );


  toast._timer =
    setTimeout(
      () => {

        toast.style.display =
          "none";

      },
      3000
    );

}


// =========================================================
// EXPOSE FUNCTIONS
// =========================================================

window.handleSearch =
  handleSearch;


window.resetSearch =
  resetSearch;


window.applyFilters =
  applyFilters;


window.resetFilters =
  resetFilters;


window.showProductDetails =
  showProductDetails;


window.loadAllProducts =
  loadAllProducts;


window.showPriceHistory =
  showPriceHistory;


window.apiFetch =
  apiFetch;


// =========================================================
// READY
// =========================================================

console.log(
  "🚀 AI Shopping Agent frontend ready!"
);