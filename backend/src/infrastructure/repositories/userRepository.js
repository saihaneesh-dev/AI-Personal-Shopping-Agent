const UserModel = require(
  "../database/userModel"
);


class UserRepository {

  // =====================================================
  // CREATE USER
  // =====================================================

  async create(userData) {

    const user =
      await UserModel.create(
        userData
      );

    return user;
  }


  // =====================================================
  // FIND USER BY EMAIL
  // =====================================================

  async findByEmail(email) {

    return await UserModel.findOne({
      email:
        String(email)
          .trim()
          .toLowerCase()
    });

  }


  // =====================================================
  // FIND USER BY ID
  // =====================================================

  async findById(id) {

    return await UserModel.findById(id);

  }


  // =====================================================
  // CHECK EMAIL EXISTS
  // =====================================================

  async existsByEmail(email) {

    const user =
      await UserModel.findOne({
        email:
          String(email)
            .trim()
            .toLowerCase()
      })
      .select("_id");

    return Boolean(user);

  }

}


module.exports = UserRepository;