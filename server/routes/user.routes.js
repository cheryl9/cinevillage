const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const {
  getLogin,
  postLogin,
  getLogout,
  getProfile,
  updateProfile,
  getChangePassword,
  postChangePassword,
  getForgotPassword,
  postForgotPassword,
  getResetPassword,
  postResetPassword,
} = require("../handlers/user/user.handlers");

router.get("/login", getLogin);
router.post("/dologin", postLogin);
router.get("/logout", getLogout);

// Profile routes
router.get("/profile", requireAuth, getProfile);
router.post("/profile/update", requireAuth, updateProfile);

// Password change routes
router.get("/change-password", requireAuth, getChangePassword);
router.post("/change-password", requireAuth, postChangePassword);

// Password reset routes
router.get("/forgot-password", getForgotPassword);
router.post("/forgot-password", postForgotPassword);
router.get("/reset-password/:token", getResetPassword);
router.post("/reset-password", postResetPassword);

module.exports = router;
