const express = require("express");
const router = express.Router();

const employeeController = require("../controller/employeeController");
const userController = require("../controller/authController");
const wrapAsync = require("../helper/wrapAsync");
const authCheck = require("../middleware/authCheck");
const roleCheck = require("../middleware/roleCheck");

router.post(
  "/create/employee",
  authCheck,
  roleCheck("ADMIN"),
  wrapAsync(employeeController.createEmployee),
);
router.get(
  "/all-employee",
  authCheck,
  roleCheck("ADMIN"),
  wrapAsync(employeeController.getEmployees),
);
router.get(
  "/details/employee/:employeeId",
  authCheck,
  roleCheck("ADMIN"),
  wrapAsync(employeeController.getEmployeeDetails),
);
router.patch(
  "/update/employee/:employeeId",
  authCheck,
  roleCheck("ADMIN"),
  wrapAsync(employeeController.updateEmployee),
);
router.patch(
  "/delete/employee/:employeeId",
  authCheck,
  roleCheck("ADMIN"),
  wrapAsync(employeeController.deleteEmployee),
);

module.exports = router;
