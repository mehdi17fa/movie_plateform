const express = require("express");
const Rating = require("../models/Rating");

const router = express.Router();

// ➕ Ajouter une note
router.post("/", async (req, res) => {
  const { userId, movieId, rating } = req.body;

  const newRating = new Rating({ userId, movieId, rating });
  await newRating.save();

  res.json({ message: "Rating added" });
});

// 📊 Moyenne d’un film
router.get("/:movieId/average", async (req, res) => {
  const movieId = Number(req.params.movieId);

  const result = await Rating.aggregate([
    { $match: { movieId } },
    { $group: { _id: "$movieId", avgRating: { $avg: "$rating" } } }
  ]);

  res.json(result[0] || { avgRating: 0 });
});

// 📄 Notes d’un film
router.get("/:movieId", async (req, res) => {
  const movieId = Number(req.params.movieId);
  const ratings = await Rating.find({ movieId });
  res.json(ratings);
});

module.exports = router;
