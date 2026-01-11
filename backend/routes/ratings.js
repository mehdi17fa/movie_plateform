const express = require("express");
const Rating = require("../models/Rating");
const router = express.Router();

router.post("/", async (req, res) => {
  const { user, movieId, value } = req.body;

  await Rating.findOneAndUpdate(
    { user, movieId },
    { value },
    { upsert: true }
  );

  res.json({ success: true });
});

router.get("/:movieId", async (req, res) => {
  const ratings = await Rating.find({ movieId: req.params.movieId });
  const avg =
    ratings.reduce((a, r) => a + r.value, 0) / (ratings.length || 1);

  res.json({ avg });
});

module.exports = router;
