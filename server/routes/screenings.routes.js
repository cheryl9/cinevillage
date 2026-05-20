const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const {
  getScreenings,
  getCreateScreening,
  postCreateScreening,
  getViewScreening,
  getEditScreening,
  postEditScreening,
  postDeleteScreening,
} = require("../handlers/screenings/screenings.handlers");

router.get("/", requireAuth, getScreenings);
router.get("/create", requireAuth, getCreateScreening);
router.post("/create", requireAuth, postCreateScreening);
router.get("/:id/view", requireAuth, getViewScreening);
router.get("/:id/edit", requireAuth, getEditScreening);
router.post("/:id/edit", requireAuth, postEditScreening);
router.post("/:id/delete", requireAuth, postDeleteScreening);

module.exports = router;
