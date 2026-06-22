const express = require("express");
const router = express.Router();
const attendanceController = require("../controller/attendanceController");
const wrapAsync = require("../helper/wrapAsync");
const authCheck = require("../middleware/authCheck"); 


router.post("/create/attendance", authCheck, wrapAsync(attendanceController.createClockInOut));
router.get("/all-attendance", authCheck, wrapAsync(attendanceController.getAttendance));

module.exports = router;