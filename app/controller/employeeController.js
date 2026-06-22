const EmployeeModel = require("../model/employeeModel");
const {
  employeeValidationSchema,
  employeeUpdateValidationSchema,
} = require("../helper/schemaValidationJoi");
const bcrypt = require("bcryptjs");
const UserModel = require("../model/userModel");

class EmployeeController {
  //create employee
  async createEmployee(req, res) {
    const { error, value } = employeeValidationSchema.validate(req.body, {
      abortEarly: false,
    });

    if (error) {
      console.log(error.details.map((err) => err.message));
      return res.status(400).json({
        status: false,
        message: "failed to create employee!",
        errors: error.details.map((err) => err.message),
      });
    }

    const hashedPassword = await bcrypt.hash(value.password, 10);
    const newUser = await UserModel.create({
      firstName: value.firstName,
      lastName: value.lastName,
      email: value.email,
      password: hashedPassword,
      role: value.role || "EMPLOYEE",
    });
    
    const newEmployee = await EmployeeModel.create({
      userId: newUser._id,
      firstName: value.firstName,
      lastName: value.lastName,
      email: value.email,
      phone: value.phone,
      position: value.position,
      departments: value.departments || "Engineering",
      basicSalary: Number(value.basicSalary) || 0,
      allowances: Number(value.allowances) || 0,
      deductions: Number(value.deductions) || 0,
      joinDate: new Date(value.joinDate),
      bio: value.bio || "",
    });

    return res.status(201).json({
      status: true,
      message: "employye created successfully",
      data: newEmployee,
    });
  }

  //get Employees
  async getEmployees(req, res) {
    const { departments } = req.query;
    const query = {};
    if (departments) {
      query.$or = [
        { departments: { $regex: departments, $options: "i" } },
        { firstName: { $regex: departments, $options: "i" } },
        { lastName: { $regex: departments, $options: "i" } },
      ];
    }

    const allEmployee = await EmployeeModel.find(query, { __v: 0 })
      .sort({
        createdAt: -1,
      })
      .populate("userId", "email role")
      .lean(); //lean returns plain js object without extra mongoose functions

    return res.status(200).json({
      status: true,
      message: "employee data fetched successfully !",
      data: allEmployee,
    });
  }

  //get Employee details
  async getEmployeeDetails(req, res) {
    const existingEmployee = await EmployeeModel.findById(
      req.params.employeeId,
      { __v: 0, password: 0 },
    );
    if (!existingEmployee) {
      return res.status(404).json({
        status: false,
        message: "no employee found!",
      });
    }

    return res.status(200).json({
      status: true,
      message: "data fetch successfully",
      data: existingEmployee,
    });
  }

  //update Employees
  async updateEmployee(req, res) {
    const { value } = employeeUpdateValidationSchema.validate(req.body, {
      abortEarly: false,
    });

    const existingEmployee = await EmployeeModel.findById(
      req.params.employeeId,
    );

    if (!existingEmployee) {
      return res.status(404).json({
        status: false,
        message: "no employee found!",
      });
    }

    if (value.email) {
      const existingEmail = await EmployeeModel.findOne({
        email: value.email,
        _id: { $ne: req.params.employeeId },
      });

      if (existingEmail) {
        return res.status(409).json({
          status: false,
          message: "This email is already in use!",
        });
      }
    }
    const updatedEmployee = await EmployeeModel.findByIdAndUpdate(
      req.params.employeeId,
      {
        firstName: value.firstName,
        lastName: value.lastName,
        email: value.email,
        phone: value.phone,
        position: value.position,
        department: value.department || "Engineering",
        basicSalary: Number(value.basicSalary) || 0,
        allowances: Number(value.allowances) || 0,
        deductions: Number(value.deductions) || 0,
        employeeStatus: value.employeeStatus || "ACTIVE",
        bio: value.bio || "",
      },
    );

    //update user
    const userUpdate = { email: value.email };
    if (value.role) userUpdate.role = value.role;

    const updatedUser = await UserModel.findByIdAndUpdate(
      existingEmployee.userId,
      userUpdate,
    );

    return res.status(200).json({
      status: true,
      message: "data updated successfully",
      data: updatedEmployee,
    });
  }

  //delete Employees
  async deleteEmployee(req, res) {
    const existingEmployee = await EmployeeModel.findById(
      req.params.employeeId,
    );

    if (!existingEmployee) {
      return res.status(404).json({
        status: false,
        message: "no employee found!",
      });
    }

    existingEmployee.isDeleted = !existingEmployee.isDeleted;
    existingEmployee.employeeStatus = existingEmployee.isDeleted
      ? "INACTIVE"
      : "ACTIVE";

    const deletedEmployee = await existingEmployee.save();
    return res.status(200).json({
      status: true,
      message: deletedEmployee.isDeleted
        ? "Employee blocked successfully"
        : "Employee unblocked successfully",
      data: deletedEmployee,
    });
  }
}

module.exports = new EmployeeController();
