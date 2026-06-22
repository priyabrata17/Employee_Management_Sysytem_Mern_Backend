const UserModel = require("../model/userModel");
const EmployeeModel = require("../model/employeeModel");
const AttendanceModel = require("../model/attendanceModel");
const LeaveModel = require("../model/leaveApplicationModel");
const generateToken = require("../helper/generateTokens");
const bcrypt = require("bcryptjs");
const departments = require("../constants/departments");
const PayslipModel = require("../model/paySlipModel");

class AuthController {
  //login
  async login(req, res) {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "all fields are required !",
      });
    }

    const existingUser = await UserModel.findOne({ email, role });
    if (!existingUser) {
      return res.status(404).json({
        message: "no employee found !",
      });
    }

    const isMatch = await bcrypt.compare(password, existingUser.password);
    if (!isMatch) {
      return res.status(400).json({
        status: false,
        message: "invalid credentials !",
      });
    }

    const { accessToken } = generateToken(existingUser);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      status: true,
      message: "welcome, login successfully",
      data: {
        _id: existingUser._id,
        firstName: existingUser.firstName,
        lastName: existingUser.lastName,
        email: existingUser.email,
        role: existingUser.role,
      },
    });
  }
  //login admin
  async loginAdmin(req, res) {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "all fields are required !",
      });
    }

    const existingUser = await UserModel.findOne({ email, role });
    if (!existingUser) {
      return res.status(404).json({
        message: "no admin found !",
      });
    }

    const isMatch = await bcrypt.compare(password, existingUser.password);
    if (!isMatch) {
      return res.status(400).json({
        status: false,
        message: "invalid credentials !",
      });
    }

    const { accessToken } = generateToken(existingUser);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      status: true,
      message: "welcome, login successfully",
      data: {
        _id: existingUser._id,
        firstName: existingUser.firstName,
        lastName: existingUser.lastName,
        email: existingUser.email,
        role: existingUser.role,
      },
    });
  }

  //logout
  async logout(req, res) {
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });

    return res.status(200).json({
      status: true,
      message: "User logout successfully",
    });
  }

  //changePassword
  async changePassword(req, res) {
    const existingUser = await UserModel.findOne({ email: req.user.email });
    if (!existingUser) {
      return res.status(404).json({
        status: false,
        message: "User does not exists !!",
      });
    }

    const { oldPassword, newPassword, confirmPassword } = req.body;
    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        status: false,
        message: "All fields are required !!",
      });
    }

    const isMatch = await bcrypt.compare(oldPassword, existingUser.password);
    if (!isMatch) {
      return res.status(400).json({
        status: false,
        message: "Password is not match with your old password !!",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        status: false,
        message: "New password and Confirm password should be same !!",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    existingUser.password = hashedPassword;

    await existingUser.save();
    return res.status(200).json({
      status: true,
      message: "Password updated successfully",
    });
  }

  //dashboard
  async dashboard(req, res) {
    if (req.user && req.user.role === "ADMIN") {
      const [totalEmployees, todayAttendance, pendingLeaves] =
        await Promise.all([
          EmployeeModel.countDocuments({ isDeleted: false }),
          AttendanceModel.countDocuments({
            date: {
              $gte: new Date(new Date().setHours(0, 0, 0, 0)),
              $lt: new Date(new Date().setHours(24, 0, 0, 0)),
            },
          }),
          LeaveModel.countDocuments({ status: "PENDING" }),
        ]);

      return res.status(200).json({
        status: true,
        message: "data fetch successfully",
        data: {
          role: "ADMIN",
          totalEmployees,
          totalDepartments: departments.length,
          todayAttendance,
          pendingLeaves,
        },
      });
    } else {
      const existingEmployee = await EmployeeModel.findOne({
        userId: req.user._id,
      }).lean();

      if (!existingEmployee) {
        return res.status(404).json({
          status: false,
          message: "no employee found!",
        });
      }

      const today = new Date();

      const [currentMonthAttendance, pendingLeaves, latestPayslip] =
        await Promise.all([
          AttendanceModel.countDocuments({
            employeeId: existingEmployee._id,
            date: {
              $gte: new Date(today.getFullYear(), today.getMonth(), 1),
              $lt: new Date(today.getFullYear(), today.getMonth() + 1, 1),
            },
          }),
          LeaveModel.countDocuments({
            employeeId: existingEmployee._id,
            status: "PENDING",
          }),
          PayslipModel.findOne({ employeeId: existingEmployee._id })
            .sort({
              createdAt: -1,
            })
            .lean(),
        ]);

      return res.status(200).json({
        status: true,
        message: "data fetch successfully",
        data: {
          role: "EMPLOYEE",
          currentMonthAttendance,
          pendingLeaves,
          latestPayslip: latestPayslip ? latestPayslip : null,
        },
      });
    }
  }

  //authCheck verify
  async isAuthenticated(req, res) {
    return res.status(200).json({
      status: true,
      message: "user is authenticated",
      data: {
        _id: req.user._id,
        firstName: existingUser.firstName,
        lastName: existingUser.lastName,
        email: req.user.email,
        role: req.user.role,
      },
    });
  }
}

module.exports = new AuthController();
