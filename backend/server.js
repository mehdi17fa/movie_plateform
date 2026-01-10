const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

const authRoutes = require("./routes/auth");
const ratingRoutes = require("./routes/ratings");
const movieRoutes = require("./routes/movies");

const Movie = require("./models/Movie");

// Middleware
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/ratings", ratingRoutes);
app.use("/api/movies", movieRoutes);

// Routes test
app.get("/", (req, res) => {
  res.json({ message: "API fonctionne !" });
});

// MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/movie_platform")
  .then(() => console.log("✅ MongoDB connecté"))
  .catch(err => console.error(err));

// 🔥 SEED PROPRE (UNE SEULE FOIS)
mongoose.connection.once("open", async () => {
  const count = await Movie.countDocuments();

  if (count === 0) {
    await Movie.insertMany([
      {
        movieId: 1,
        title: "GoldenEye",
        genres: "Action|Adventure|Thriller",
        poster: "https://image.tmdb.org/t/p/w500/ztTsg88ByKgcW9jLaKzj8GnhQbP.jpg"
      },
      {
        movieId: 2,
        title: "Toy Story",
        genres: "Adventure|Animation|Comedy",
        poster: "https://image.tmdb.org/t/p/w500/uXDfjJbdP4ijW5hWSBrPrlKpxab.jpg"
      }
    ]);

    console.log("🎬 Movies seeded");
  }
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
});
