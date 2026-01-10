const mongoose = require("mongoose");

const MovieSchema = new mongoose.Schema({
  title: String,
  year: Number,
  genres: String,
  poster: String
});

module.exports = mongoose.model("Movie", MovieSchema);
