const payslipModel = require("../model/paySlipModel");
const { createPayslipSchema } = require("../helper/schemaValidationJoi");
const employeeModel = require("../model/employeeModel");

class PayslipController {
  async createPayslip(req, res) {
    const { error, value } = await createPayslipSchema.validate(req.body, {
      abortEarly: false,
    });

    if (error) {
      return res.status(400).json({
        status: false,
        errors: error.details.map((err) => err.message),
      });
    }

    const netSalary =
      Number(value.basicSalary) +
      Number(value.allowances || 0) -
      Number(value.deductions || 0);

    const newPayslip = await payslipModel.create({
      employeeId: value.employeeId,
      month: Number(value.month),
      year: Number(value.year),
      basicSalary: Number(value.basicSalary || 0),
      allowances: Number(value.allowances || 0),
      deductions: Number(value.deductions || 0),
      netSalary,
    });

    return res.status(201).json({
      status: true,
      message: "payslip created successfully",
      data: newPayslip,
    });
  }

  async getPayslips(req, res) {
    if (req.user && req.user.role === "ADMIN") {
      const paySlips = await payslipModel
        .find({})
        .populate("employeeId", "firstName lastName email position departments")
        .sort({ createdAt: -1 });

      return res.status(200).json({
        status: true,
        message: "data fetch successfully",
        data: paySlips,
      });
    } else {
      const existingEmployee = await employeeModel.findOne({
        userId: req.user._id,
      });
      if (!existingEmployee) {
        return res.status(404).json({
          status: false,
          message: "no employee found!",
        });
      }

      const paySlips = await payslipModel
        .find({ employeeId: existingEmployee._id })
        .populate("employeeId", "firstName lastName email position departments")
        .sort({ createdAt: -1 });

      return res.status(200).json({
        status: true,
        message: "payslip fetch successfully",
        data: paySlips,
      });
    }
  }

  async getPayslipDetails(req, res) {
    const existingPayslip = await payslipModel
      .findById(req.params.paySlipId)
      .populate("employeeId", "firstName lastName email position departments")
      .sort({ createdAt: -1 });

    if (!existingPayslip) {
      return res.status(404).json({
        status: false,
        message: "no payslip found!",
      });
    }

    return res.status(200).json({
      status: true,
      message: "payslip data fetch successfully",
      data: existingPayslip,
    });
  }
}

module.exports = new PayslipController();
