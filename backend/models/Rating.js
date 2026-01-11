const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema({
  user: String,
  movieId: Number,
  value: Number,
});

module.exports = mongoose.model("Rating", ratingSchema);
