require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const movieRoutes = require("./routes/movies");
const authRoutes = require("./routes/auth");
const ratingRoutes = require("./routes/ratings");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/movies", movieRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/ratings", ratingRoutes);

app.get("/", (req, res) => {
  res.json({ message: "API OK" });
});

mongoose
  .connect("mongodb://127.0.0.1:27017/movie_platform")
  .then(() => console.log("✅ MongoDB connecté"))
  .catch(console.error);

app.listen(3000, () => {
  console.log("🚀 Server http://localhost:3000");
});
