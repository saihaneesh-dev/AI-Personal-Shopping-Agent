// =========================================================
// AI SHOPPING AGENT — AUTHENTICATION
// =========================================================

const API_BASE ="https://ai-shopping-agent-api.onrender.com/api";

// =========================================================
// SAVE LOGIN SESSION
// =========================================================

function saveLoginSession(data) {

  if (!data || !data.token || !data.user) {
    console.error("❌ Invalid login response");
    return false;
  }

  localStorage.setItem(
    "shoppingAgentToken",
    data.token
  );

  localStorage.setItem(
    "shoppingAgentUser",
    JSON.stringify(data.user)
  );

  console.log(
    "✅ Login session saved"
  );

  return true;
}


// =========================================================
// GET LOGGED-IN USER
// =========================================================

function getLoggedInUser() {

  const user =
    localStorage.getItem(
      "shoppingAgentUser"
    );

  if (!user) {
    return null;
  }

  try {

    return JSON.parse(user);

  } catch (error) {

    console.error(
      "❌ Invalid stored user data"
    );

    localStorage.removeItem(
      "shoppingAgentUser"
    );

    return null;

  }

}


// =========================================================
// GET TOKEN
// =========================================================

function getAuthToken() {

  return localStorage.getItem(
    "shoppingAgentToken"
  );

}


// =========================================================
// CHECK AUTHENTICATION
// =========================================================

function checkAuthentication() {

  const token =
    getAuthToken();

  const user =
    getLoggedInUser();


  if (!token || !user) {

    console.warn(
      "⚠️ User is not logged in"
    );

    // We will enable this after
    // login.html is fully connected.

    return false;

  }


  console.log(
    "✅ User authenticated:",
    user.email
  );


  updateLoggedInUserUI(
    user
  );


  return true;

}


// =========================================================
// UPDATE USER INFORMATION IN UI
// =========================================================

function updateLoggedInUserUI(
  user
) {

  if (!user) {
    return;
  }


  const name =
    user.name ||
    "User";


  // -------------------------------------------------------
  // Header greeting
  // -------------------------------------------------------

  const greeting =
    document.querySelector(
      ".welcome h1"
    );


  if (greeting) {

    greeting.textContent =
      `👋 Hello, ${name}!`;

  }


  // -------------------------------------------------------
  // Sidebar username
  // -------------------------------------------------------

  const sidebarName =
    document.querySelector(
      ".sidebar-user .user-info strong"
    );


  if (sidebarName) {

    sidebarName.textContent =
      name;

  }


  // -------------------------------------------------------
  // Avatar
  // -------------------------------------------------------

  const firstLetter =
    name
      .charAt(0)
      .toUpperCase();


  document
    .querySelectorAll(
      ".avatar"
    )
    .forEach(
      avatar => {

        avatar.textContent =
          firstLetter;

      }
    );

}


// =========================================================
// LOGOUT
// =========================================================

function logoutUser() {

  localStorage.removeItem(
    "shoppingAgentToken"
  );

  localStorage.removeItem(
    "shoppingAgentUser"
  );


  console.log(
    "👋 User logged out"
  );


  window.location.href =
    "login.html";

}


// =========================================================
// EXPOSE FUNCTIONS
// =========================================================

window.saveLoginSession =
  saveLoginSession;

window.getLoggedInUser =
  getLoggedInUser;

window.getAuthToken =
  getAuthToken;

window.checkAuthentication =
  checkAuthentication;

window.updateLoggedInUserUI =
  updateLoggedInUserUI;

window.logoutUser =
  logoutUser;


// =========================================================
// READY
// =========================================================

console.log(
  "🔐 Authentication module loaded"
);