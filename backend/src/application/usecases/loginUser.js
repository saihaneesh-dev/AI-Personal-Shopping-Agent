const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const UserRepository = require(
  "../../infrastructure/repositories/userRepository"
);

class LoginUser {

  constructor() {
    this.userRepository = new UserRepository();
  }

  async execute(email, password) {

    // Find user by email
    const user =
      await this.userRepository.findByEmail(email);

    if (!user) {

      throw new Error(
        "Invalid email or password."
      );

    }

    // Compare password
    const isPasswordValid =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!isPasswordValid) {

      throw new Error(
        "Invalid email or password."
      );

    }

    // JWT secret
    const secret =
      process.env.JWT_SECRET;

    if (!secret) {

      throw new Error(
        "JWT_SECRET is not configured."
      );

    }

    // Create token
    const token =
      jwt.sign(
        {
          userId: user._id,
          email: user.email
        },
        secret,
        {
          expiresIn: "7d"
        }
      );

    // Do not send password to frontend
    const userData = {
      id: user._id,
      name: user.name,
      email: user.email
    };

    return {
      token,
      user: userData
    };
  }
}

module.exports = LoginUser;