const express = require("express");
const {
  getSavedRoutes,
  optimizeRoute,
  saveRoute,
  searchLocations,
} = require("../controllers/routeController");

const router = express.Router();

router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

router.get("/search-locations", searchLocations);
router.post("/optimize-route", optimizeRoute);
router.post("/routes/save", saveRoute);
router.get("/routes", getSavedRoutes);

module.exports = router;
