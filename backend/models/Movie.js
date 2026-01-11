const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({
  movieId: Number,
  title: { type: String, required: true },
  genres: String,
  year: Number,
  posterPath: String // ✅ IMPORTANT
});

module.exports = mongoose.model("Movie", movieSchema);
