const UserModel = require("../model/userModel");
const bcrypt = require("bcryptjs");

module.exports = async function createAdmin(req, res) {
  const { email, password, role,firstName, lastName } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);
  const newAdmin = await UserModel.create({
    firstName,
    lastName,
    email,
    password: hashedPassword,
    role,
  });

  return res.status(201).json({
    message: "admin created successfully",
    data: newAdmin,
  });
};
