const express = require("express");
const router = express.Router();

const wrapAsync = require("../helper/wrapAsync");
const authCheck = require("../middleware/authCheck");
const roleCheck = require("../middleware/roleCheck");
const paySlipController = require("../controller/paySlipController");

router.get("/payslips", authCheck, wrapAsync(paySlipController.getPayslips));
router.post(
  "/create/payslip",
  authCheck,
  wrapAsync(paySlipController.createPayslip),
);
router.get(
  "/payslip/:paySlipId",
  authCheck,
  wrapAsync(paySlipController.getPayslipDetails),
);

module.exports = router;
