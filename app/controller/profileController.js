const EmployeeModel = require("../model/employeeModel");

class ProfileController {
  async getProfile(req, res) {
    const existingEmployee = await EmployeeModel.findOne(
      {
        userId: req.user._id,
      },
      { __v: 0 },
    );
    if (!existingEmployee) {
      return res.status(404).json({
        status: false,
        message: "no employee found !",
      });
    }

    return res.status(200).json({
      status: true,
      message: "data fetch successfully",
      data: existingEmployee,
    });
  }

  async updateProfile(req, res) {
    const { bio } = req.body;
    const existingEmployee = await EmployeeModel.findOne(
      {
        userId: req.user._id,
      },
      { __v: 0 },
    );

    if (!existingEmployee) {
      return res.status(404).json({
        status: false,
        message: "no employee found !",
      });
    }

    if (existingEmployee.isDeleted) {
      return res.status(403).json({
        status: false,
        message: "your account has been deactivated. please contact admin team",
      });
    }

    const updatedEmployee = await EmployeeModel.findByIdAndUpdate(
      existingEmployee._id,
      {
        bio,
      },
      {
        new: true,
      },
    );

    return res.status(200).json({
      status: true,
      message: "profile updated successfully",
      data: updatedEmployee.bio,
    });
  }
}

module.exports = new ProfileController();
