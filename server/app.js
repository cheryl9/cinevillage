const express = require("express");
const session = require("express-session");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

const { initDBIfNecessary } = require("./services/db");
const { getDashboardStats } = require("./services/dashboard.service");
const {
  requireAuth,
  csrfProtection,
  validateCSRF,
} = require("./middleware/auth");
const userRoutes = require("./routes/user.routes");
const movieRoutes = require("./routes/movies.routes");
const screeningRoutes = require("./routes/screenings.routes");
const cinemasRouter = require("./routes/cinemas.routes");
const bookingsRouter = require("./routes/bookings.routes");
const apiRouter = require("./routes/api.routes");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// CORS middleware - MUST come before all routes and static files
app.use((req, res, next) => {
  const allowedOrigins = ["http://localhost:3000", "http://localhost:3001"];
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
  }
  res.header("Access-Control-Allow-Credentials", "true");
  res.header(
    "Access-Control-Allow-Methods",
    "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Origin,X-Requested-With,Content-Type,Accept,Authorization",
  );
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false },
  }),
);

app.use("/api", apiRouter);

app.use(csrfProtection);

app.use("/", userRoutes);
app.use("/admin/cinemas", cinemasRouter);
app.use("/admin/movies", movieRoutes);
app.use("/admin/screenings", screeningRoutes);
app.use("/admin/bookings", bookingsRouter);

app.get("/", (req, res) => {
  res.redirect("/login");
});

app.get("/admin/dashboard", requireAuth, async (req, res) => {
  try {
    const stats = await getDashboardStats();
    res.render("dashboard/dashboard", { stats });
  } catch (err) {
    console.error(err);
    res.send("Error: " + err.message);
  }
});

app.listen(PORT, async () => {
  await initDBIfNecessary();
  console.log(`Server running on port ${PORT}`);
});
