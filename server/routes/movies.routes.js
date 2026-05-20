const express = require("express");
const router = express.Router();
const { requireAuth, validateCSRF } = require("../middleware/auth");
const {
  getMovies,
  getCreateMovie,
  postCreateMovie,
  getEditMovie,
  postEditMovie,
  postDeleteMovie,
  upload,
} = require("../handlers/movies/movies.handlers");

router.get("/", requireAuth, getMovies);
router.get("/create", requireAuth, getCreateMovie);
router.post(
  "/create",
  requireAuth,
  upload.single("poster"),
  validateCSRF,
  postCreateMovie,
);
router.get("/:id/edit", requireAuth, getEditMovie);
router.post(
  "/:id/edit",
  requireAuth,
  upload.single("poster"),
  validateCSRF,
  postEditMovie,
);
router.post("/:id/delete", requireAuth, validateCSRF, postDeleteMovie);

module.exports = router;
