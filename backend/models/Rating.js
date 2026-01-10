const mongoose = require("mongoose");

const RatingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  movieId: Number,
  rating: Number
});

module.exports = mongoose.model("Rating", RatingSchema);
