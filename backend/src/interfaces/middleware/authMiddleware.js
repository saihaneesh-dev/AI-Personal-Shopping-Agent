const jwt = require("jsonwebtoken");


// =====================================================
// AUTHENTICATION MIDDLEWARE
// =====================================================

const authMiddleware = (req, res, next) => {

  try {

    // ---------------------------------------------------
    // GET AUTHORIZATION HEADER
    // ---------------------------------------------------

    const authHeader =
      req.headers.authorization;


    if (!authHeader) {

      return res.status(401).json({
        success: false,
        message: "Authentication required."
      });

    }


    // ---------------------------------------------------
    // CHECK BEARER TOKEN
    // ---------------------------------------------------

    if (
      !authHeader.startsWith("Bearer ")
    ) {

      return res.status(401).json({
        success: false,
        message: "Invalid authentication format."
      });

    }


    // ---------------------------------------------------
    // EXTRACT TOKEN
    // ---------------------------------------------------

    const token =
      authHeader.split(" ")[1];


    if (!token) {

      return res.status(401).json({
        success: false,
        message: "Authentication token is missing."
      });

    }


    // ---------------------------------------------------
    // JWT SECRET
    // ---------------------------------------------------

    const secret =
      process.env.JWT_SECRET;


    if (!secret) {

      console.error(
        "❌ JWT_SECRET is not configured."
      );

      return res.status(500).json({
        success: false,
        message: "Server authentication configuration error."
      });

    }


    // ---------------------------------------------------
    // VERIFY TOKEN
    // ---------------------------------------------------

    const decoded =
      jwt.verify(
        token,
        secret
      );


    // ---------------------------------------------------
    // ATTACH USER INFORMATION TO REQUEST
    // ---------------------------------------------------

    req.user = decoded;


    // ---------------------------------------------------
    // CONTINUE
    // ---------------------------------------------------

    next();


  } catch (error) {

    console.error(
      "❌ Authentication error:",
      error.message
    );


    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token."
    });

  }

};


module.exports =
  authMiddleware;