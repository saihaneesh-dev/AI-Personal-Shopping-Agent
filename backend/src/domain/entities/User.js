class User {

  constructor({
    id = null,
    name,
    email,
    password,
    createdAt = new Date()
  }) {

    this.id = id;

    this.name =
      String(name || "").trim();

    this.email =
      String(email || "")
        .trim()
        .toLowerCase();

    this.password =
      password;

    this.createdAt =
      createdAt;
  }

}

module.exports = User;