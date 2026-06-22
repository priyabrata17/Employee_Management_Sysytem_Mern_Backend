const leaveModel = require("../model/leaveApplicationModel");
const employeeModel = require("../model/employeeModel");
const {
  leaveApplicationValidationSchema,
} = require("../helper/schemaValidationJoi");

class LeaveController {
  async createLeave(req, res) {
    const existingEmployee = await employeeModel.findOne({
      userId: req.user._id,
    });

    if (!existingEmployee) {
      return res.status(404).json({
        status: false,
        message: "no employee found",
      });
    }
    if (existingEmployee.isDeleted) {
      return res.status(403).json({
        status: false,
        message: "account is deactivated! contact admin",
      });
    }

    const { error, value } = await leaveApplicationValidationSchema.validate(
      req.body,
      { abortEarly: false },
    );
    if (error) {
      return res.status(400).json({
        status: false,
        errors: error.details.map((err) => err.message),
      });
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (
      new Date(value.startDate) <= today ||
      new Date(value.endDate) <= today
    ) {
      return res.status(400).json({
        status: false,
        message: "leave date must be future date !",
      });
    }
    if (new Date(value.endtDate) < new Date(value.startDate)) {
      return res.status(400).json({
        status: false,
        message: "end date must be greater than start date !",
      });
    }

    const newLeave = await leaveModel.create({
      employeeId: existingEmployee._id,
      type: value.type,
      startDate: value.startDate,
      endDate: value.endDate,
      reason: value.reason,
      status: "PENDING",
    });

    return res.status(201).json({
      status: true,
      message: "leave request submitted successfully",
      data: newLeave,
    });
  }

  //get leaves
  async getLeaves(req, res) {
    const status = req.query.status;
    if (req.user.role === "ADMIN") {
      let query = status ? { status } : {};
      const allLeaves = await leaveModel
        .find(query)
        .populate("employeeId", "firstName lastName email position departments")
        .sort({ createdAt: -1 });
      return res.status(200).json({
        status: true,
        message: "leave data fetch successfully",
        data: allLeaves,
      });
    } else {
      const existingEmployee = await employeeModel
        .findOne({ userId: req.user._id })
        .lean();
      if (!existingEmployee) {
        return res.status(404).json({
          status: false,
          message: "no employee found !",
        });
      }

      const leaves = await leaveModel
        .find({
          employeeId: existingEmployee._id,
        })
        .populate("employeeId", "firstName lastName email position departments")
        .sort({ createdAt: -1 });

      return res.status(200).json({
        status: true,
        message: "data fetch successfully",
        data: leaves,
      });
    }
  }

  //update leave status
  async updateLeaveStatus(req, res) {
    const { status } = req.body;
    if (!["PENDING", "APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        status: false,
        message: "invalid status !",
      });
    }

    const updatedStatus = await leaveModel
      .findByIdAndUpdate(
        req.params.leaveId,
        {
          status,
        },
        { returnDocument: "after" },
      )
      .populate("employeeId", "firstName lastName email position departments");

    return res.status(200).json({
      status: true,
      message: "leave data updated successfully",
      data: updatedStatus,
    });
  }
}

module.exports = new LeaveController();
