const express = require("express");
const router = express.Router();

const authController = require("../controller/authController");
const wrapAsync = require("../helper/wrapAsync");
const authCheck = require("../middleware/authCheck");
const tempAdminController = require("../controller/tempAdminController");

router.post("/auth/employee/login", wrapAsync(authController.login));
router.post("/auth/admin/login", wrapAsync(authController.loginAdmin));
router.post("/auth/logout", authCheck, wrapAsync(authController.logout));
router.get("/auth/dashboard", authCheck, wrapAsync(authController.dashboard));
router.get(
  "/auth/is-authenticated",
  authCheck,
  wrapAsync(authController.isAuthenticated),
);
router.patch(
  "/auth/update-password",
  authCheck,
  wrapAsync(authController.changePassword),
);

router.post("/temp/admin", wrapAsync(tempAdminController));

module.exports = router;
