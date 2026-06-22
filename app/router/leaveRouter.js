const express = require("express");
const router = express.Router();

const wrapAsync = require("../helper/wrapAsync");
const authCheck = require("../middleware/authCheck");
const roleCheck = require("../middleware/roleCheck");
const leaveApplicationContoller = require("../controller/leaveApplicationContoller");

router.get(
  "/leaves",
  authCheck,
  wrapAsync(leaveApplicationContoller.getLeaves),
);
router.post(
  "/create/leave",
  authCheck,
  roleCheck("EMPLOYEE"),
  wrapAsync(leaveApplicationContoller.createLeave),
);

router.patch(
  "/update/leave/:leaveId",
  authCheck,
  roleCheck("ADMIN"),
  wrapAsync(leaveApplicationContoller.updateLeaveStatus),
);

module.exports = router;
