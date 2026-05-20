const bcrypt = require("bcrypt");
const crypto = require("crypto");
const {
  getUserByEmail,
  getUserById,
  updateUser,
  createPasswordResetToken,
  getPasswordResetToken,
  markPasswordResetAsUsed,
} = require("../../services/user.service");

async function getLogin(req, res) {
  res.render("auth/login", { error: null });
}

async function postLogin(req, res) {
  const { email, password } = req.body;
  const foundUser = await getUserByEmail(email);
  if (foundUser && (await bcrypt.compare(password, foundUser.passwordHash))) {
    req.session.userId = foundUser._id;
    res.redirect("/admin/dashboard");
  } else {
    res.render("auth/login", { error: "Invalid email or password" });
  }
}

async function getLogout(req, res) {
  req.session.userId = null;
  res.redirect("/login");
}

async function getProfile(req, res) {
  try {
    const user = await getUserById(req.session.userId);
    if (!user) {
      return res.status(404).render("error", { message: "User not found" });
    }
    res.render("auth/profile", {
      user,
      error: null,
      success: null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render("error", { message: "Error loading profile" });
  }
}

async function updateProfile(req, res) {
  try {
    const { name, phone } = req.body;
    const userId = req.session.userId;

    if (!name || name.trim().length === 0) {
      const user = await getUserById(userId);
      return res.render("auth/profile", {
        user,
        error: "Name is required",
        success: null,
      });
    }

    await updateUser(userId, {
      name: name.trim(),
      phone: phone?.trim() || null,
    });

    const updatedUser = await getUserById(userId);
    res.render("auth/profile", {
      user: updatedUser,
      error: null,
      success: "Profile updated successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).render("error", { message: "Error updating profile" });
  }
}

async function getChangePassword(req, res) {
  res.render("auth/change-password", { error: null, success: null });
}

async function postChangePassword(req, res) {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const userId = req.session.userId;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.render("auth/change-password", {
        error: "All fields are required",
        success: null,
      });
    }

    if (newPassword.length < 6) {
      return res.render("auth/change-password", {
        error: "New password must be at least 6 characters",
        success: null,
      });
    }

    if (newPassword !== confirmPassword) {
      return res.render("auth/change-password", {
        error: "Passwords do not match",
        success: null,
      });
    }

    const user = await getUserById(userId);
    const match = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!match) {
      return res.render("auth/change-password", {
        error: "Current password is incorrect",
        success: null,
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await updateUser(userId, { passwordHash });

    res.render("auth/change-password", {
      error: null,
      success: "Password changed successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).render("error", { message: "Error changing password" });
  }
}

async function getForgotPassword(req, res) {
  res.render("auth/forgot-password", { error: null, success: null });
}

async function postForgotPassword(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.render("auth/forgot-password", {
        error: "Email is required",
        success: null,
      });
    }

    const user = await getUserByEmail(email.trim().toLowerCase());

    if (!user) {
      return res.render("auth/forgot-password", {
        error: null,
        success:
          "If an account with that email exists, a reset link has been sent.",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

    await createPasswordResetToken(user.email, resetTokenHash, expiresAt);

    const resetLink = `${process.env.APP_URL || "http://localhost:3000"}/reset-password/${resetToken}`;

    // In production, send actual email
    console.log(`Password reset link: ${resetLink}`);

    res.render("auth/forgot-password", {
      error: null,
      success:
        "If an account with that email exists, a reset link has been sent.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).render("error", { message: "Error processing request" });
  }
}

async function getResetPassword(req, res) {
  try {
    const { token } = req.params;
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const resetRecord = await getPasswordResetToken(resetTokenHash);

    if (!resetRecord) {
      return res.render("error", {
        message: "Invalid or expired reset link",
        error: { status: 400 },
      });
    }

    res.render("auth/reset-password", { token, error: null });
  } catch (err) {
    console.error(err);
    res.status(500).render("error", { message: "Error processing request" });
  }
}

async function postResetPassword(req, res) {
  try {
    const { token, newPassword, confirmPassword } = req.body;

    if (!newPassword || !confirmPassword) {
      return res.render("auth/reset-password", {
        token,
        error: "All fields are required",
      });
    }

    if (newPassword.length < 6) {
      return res.render("auth/reset-password", {
        token,
        error: "Password must be at least 6 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.render("auth/reset-password", {
        token,
        error: "Passwords do not match",
      });
    }

    const resetTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");
    const resetRecord = await getPasswordResetToken(resetTokenHash);

    if (!resetRecord) {
      return res.render("error", {
        message: "Invalid or expired reset link",
        error: { status: 400 },
      });
    }

    const user = await getUserByEmail(resetRecord.email);
    const passwordHash = await bcrypt.hash(newPassword, 10);

    await updateUser(user._id, { passwordHash });
    await markPasswordResetAsUsed(resetTokenHash);

    res.redirect("/login?message=Password%20reset%20successfully");
  } catch (err) {
    console.error(err);
    res.status(500).render("error", { message: "Error resetting password" });
  }
}

module.exports = {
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
};
