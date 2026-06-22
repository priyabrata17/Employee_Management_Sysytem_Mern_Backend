const employeeModel = require("../model/employeeModel");
const attendanceModel = require("../model/attendanceModel");

class AttendanceController {
  async createClockInOut(req, res) {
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

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingAttendance = await attendanceModel.findOne({
      employeeId: existingEmployee._id,
      date: today,
    });

    const now = new Date();
    if (!existingAttendance) {
      const isLate =
        now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 0);
      const newAttendance = await attendanceModel.create({
        employeeId: existingEmployee._id,
        date: today,
        checkIn: now,
        status: isLate ? "LATE" : "PRESENT",
      });

      return res.status(201).json({
        status: true,
        message: "check in data created successfully",
        type: "CHECK_IN",
        data: newAttendance,
      });
    } else if (!existingAttendance.checkOut) {
      const checkInTime = new Date(existingAttendance.checkIn).getTime();
      const diffMn = now.getTime() - checkInTime;
      const diffHours = diffMn / (1000 * 60 * 60);
      existingAttendance.checkOut = now;

      //compute working hours and day type
      const workingHours = parseFloat(diffHours.toFixed(2));
      let dayType = "HALF DAY";
      if (workingHours >= 8) dayType = "FULL DAY";
      else if (workingHours >= 6) dayType = "THREE QUARTER DAY";
      else if (workingHours >= 4) dayType = "HALF DAY";
      else dayType = "SHORT DAY";

      existingAttendance.workingHours = workingHours;
      existingAttendance.dayType = dayType;
      await existingAttendance.save();
      return res.status(200).json({
        status: true,
        message: "check_out marked",
        type: "CHECK_OUT",
        data: existingAttendance,
      });
    } else {
      return res.status(201).json({
        status: true,
        message: "attendance already marked for today",
        type: "CHECK_OUT",
        data: existingAttendance,
      });
    }
  }

  async getAttendance(req, res) {
    const existingEmployee = await employeeModel.findOne({
      userId: req.user._id,
    });
    if (!existingEmployee) {
      return res.status(404).json({
        status: false,
        message: "no employee found",
      });
    }

    const history = await attendanceModel
      .find({ employeeId: existingEmployee._id }, { __v: 0 })
      .sort({ date: -1 });

    return res.status(200).json({
      status: true,
      message: "attendance data fetch successfully",
      data: history,
      // employee: { isDeleted: existingEmployee.isDeleted },
    });
  }
}

module.exports = new AttendanceController();
