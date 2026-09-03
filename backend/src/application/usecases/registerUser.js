const bcrypt = require("bcryptjs");

const User = require(
  "../../domain/entities/User"
);

const UserRepository = require(
  "../../infrastructure/repositories/userRepository"
);


class RegisterUser {

  constructor() {

    this.userRepository =
      new UserRepository();

  }


  // =====================================================
  // REGISTER USER
  // =====================================================

  async execute(
    name,
    email,
    password
  ) {

    // -----------------------------------------------------
    // VALIDATE INPUT
    // -----------------------------------------------------

    name =
      String(name || "").trim();

    email =
      String(email || "")
        .trim()
        .toLowerCase();

    password =
      String(password || "");


    if (!name) {

      throw new Error(
        "Name is required."
      );

    }


    if (!email) {

      throw new Error(
        "Email is required."
      );

    }


    if (!password) {

      throw new Error(
        "Password is required."
      );

    }


    if (password.length < 6) {

      throw new Error(
        "Password must be at least 6 characters."
      );

    }


    // -----------------------------------------------------
    // CHECK IF EMAIL ALREADY EXISTS
    // -----------------------------------------------------

    const existingUser =
      await this.userRepository.existsByEmail(
        email
      );


    if (existingUser) {

      throw new Error(
        "An account with this email already exists."
      );

    }


    // -----------------------------------------------------
    // HASH PASSWORD
    // -----------------------------------------------------

    const hashedPassword =
      await bcrypt.hash(
        password,
        10
      );


    // -----------------------------------------------------
    // CREATE USER ENTITY
    // -----------------------------------------------------

    const user =
      new User({

        name: name,

        email: email,

        password: hashedPassword

      });


    // -----------------------------------------------------
    // SAVE USER TO DATABASE
    // -----------------------------------------------------

    const savedUser =
      await this.userRepository.create({

        name:
          user.name,

        email:
          user.email,

        password:
          user.password

      });


    // -----------------------------------------------------
    // RETURN SAFE USER DATA
    // NEVER RETURN PASSWORD
    // -----------------------------------------------------

    return {

      id:
        savedUser._id,

      name:
        savedUser.name,

      email:
        savedUser.email,

      createdAt:
        savedUser.createdAt

    };

  }

}


module.exports = RegisterUser;