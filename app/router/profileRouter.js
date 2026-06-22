const wrapAsync = require("../helper/wrapAsync");
const authCheck = require("../middleware/authCheck");
const express = require("express");
const router = express.Router();
const roleCheck = require("../middleware/roleCheck");
const profileController = require("../controller/profileController");

router.get(
  "/profile",
  authCheck,
  roleCheck("EMPLOYEE"),
  wrapAsync(profileController.getProfile),
);

router.patch(
  "/update/profile",
  authCheck,
  roleCheck("EMPLOYEE"),
  profileController.updateProfile,
);

module.exports = router;
