const bcrypt = require("bcrypt");
const crypto = require("crypto");
const {
  getUserByEmail,
  createUser,
  updateUser,
  createPasswordResetToken,
  getPasswordResetToken,
  markPasswordResetAsUsed,
} = require("../../services/user.service");

async function apiLogin(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Email and password are required" });
    const user = await getUserByEmail(email.trim().toLowerCase());
    if (!user)
      return res.status(401).json({ error: "Invalid email or password" });
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match)
      return res.status(401).json({ error: "Invalid email or password" });
    res.json({ success: true, user: { name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
}

async function apiRegister(req, res) {
  try {
    const { name, email, password, phone } = req.body;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return res.status(400).json({ error: "Invalid email address" });
    if (password.length < 6)
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters" });
    const existing = await getUserByEmail(email.trim().toLowerCase());
    if (existing)
      return res
        .status(409)
        .json({ error: "An account with this email already exists" });
    const passwordHash = await bcrypt.hash(password, 10);
    await createUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || null,
      passwordHash,
      role: "customer",
      createdAt: new Date(),
    });
    res.status(201).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Registration failed" });
  }
}

async function apiForgotPassword(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const user = await getUserByEmail(email.trim().toLowerCase());

    if (!user) {
      return res.json({
        success: true,
        message:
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

    const resetLink = `${process.env.CLIENT_URL || "http://localhost:3000"}/reset-password/${resetToken}`;

    console.log(`Password reset link: ${resetLink}`);

    res.json({
      success: true,
      message:
        "If an account with that email exists, a reset link has been sent.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error processing request" });
  }
}

async function apiResetPassword(req, res) {
  try {
    const { token, newPassword, confirmPassword } = req.body;

    if (!newPassword || !confirmPassword) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" });
    }

    const resetTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");
    const resetRecord = await getPasswordResetToken(resetTokenHash);

    if (!resetRecord) {
      return res.status(400).json({ error: "Invalid or expired reset link" });
    }

    const user = await getUserByEmail(resetRecord.email);
    const passwordHash = await bcrypt.hash(newPassword, 10);

    await updateUser(user._id, { passwordHash });
    await markPasswordResetAsUsed(resetTokenHash);

    res.json({ success: true, message: "Password reset successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error resetting password" });
  }
}

module.exports = { apiLogin, apiRegister, apiForgotPassword, apiResetPassword };
