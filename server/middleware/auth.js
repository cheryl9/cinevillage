const crypto = require("crypto");
const { getUserById } = require("../services/user.service");

function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    next();
  } else {
    res.redirect("/login");
  }
}

function requireRole(...roles) {
  return async (req, res, next) => {
    if (!req.session || !req.session.userId) {
      return res.redirect("/login");
    }

    try {
      const user = await getUserById(req.session.userId);
      if (!user) {
        return res.redirect("/login");
      }

      if (roles.includes(user.role)) {
        req.user = user;
        next();
      } else {
        res.status(403).render("error", {
          message:
            "Access denied. You do not have permission to access this resource.",
          error: { status: 403 },
        });
      }
    } catch (err) {
      console.error(err);
      res.status(500).render("error", { message: "Authentication error" });
    }
  };
}

function csrfProtection(req, res, next) {
  if (req.session && !req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  }
  if (req.session) {
    res.locals.csrfToken = req.session.csrfToken;
  }
  next();
}

function validateCSRF(req, res, next) {
  // Skip CSRF validation for login/logout routes and GET requests
  if (req.path === "/login" || req.path === "/logout" || req.method === "GET") {
    return next();
  }

  if (["POST", "PUT", "DELETE", "PATCH"].includes(req.method)) {
    const tokenFromRequest =
      (req.body && req.body._csrf) || req.headers["x-csrf-token"];
    const tokenFromSession = req.session ? req.session.csrfToken : null;

    if (
      !tokenFromSession ||
      !tokenFromRequest ||
      tokenFromSession !== tokenFromRequest
    ) {
      return res.status(403).json({ error: "CSRF token validation failed" });
    }
  }
  next();
}

function validateFormData(expectedFields) {
  return (req, res, next) => {
    const errors = [];

    for (const [field, type] of Object.entries(expectedFields)) {
      const value = req.body[field];

      if (value === undefined || value === null || value === "") {
        if (type !== "optional") {
          errors.push(`${field} is required`);
        }
        continue;
      }

      if (type === "number" && isNaN(value)) {
        errors.push(`${field} must be a number`);
      }
      if (type === "email" && !value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
        errors.push(`${field} must be a valid email`);
      }
      if (type === "date" && isNaN(Date.parse(value))) {
        errors.push(`${field} must be a valid date`);
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: "Validation failed", errors });
    }

    next();
  };
}

module.exports = {
  requireAuth,
  requireRole,
  csrfProtection,
  validateCSRF,
  validateFormData,
};
