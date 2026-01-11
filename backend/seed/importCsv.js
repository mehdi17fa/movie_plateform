const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const mongoose = require("mongoose");
const axios = require("axios");
const Movie = require("../models/Movie");

const csvPath = path.join(__dirname, "../data/movies.csv");

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_SEARCH_URL = "https://api.themoviedb.org/3/search/movie";

function extractYear(title) {
  const match = title.match(/\((\d{4})\)/);
  return match ? Number(match[1]) : null;
}

async function fetchPoster(title, year) {
  try {
    const res = await axios.get(TMDB_SEARCH_URL, {
      params: {
        api_key: TMDB_API_KEY,
        query: title.replace(/\(\d{4}\)/, "").trim(),
        year
      }
    });

    if (res.data.results.length > 0) {
      return res.data.results[0].poster_path || null;
    }
    return null;
  } catch (err) {
    console.error("TMDB error:", title);
    return null;
  }
}

async function importCsv() {
  const movies = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on("data", async (row) => {
        const year = extractYear(row.title);
        const posterPath = await fetchPoster(row.title, year);

        movies.push({
          movieId: Number(row.movieId),
          title: row.title,
          genres: row.genres,
          year,
          posterPath // ✅ AJOUT CLÉ
        });
      })
      .on("end", async () => {
        try {
          await Movie.deleteMany();
          await Movie.insertMany(movies, { ordered: false });
          console.log(`🎬 ${movies.length} films importés avec posters`);
          resolve();
        } catch (err) {
          reject(err);
        }
      });
  });
}

// 🚀 EXECUTION
(async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/movie_platform");
    console.log("✅ MongoDB connecté");

    await importCsv();

    console.log("✅ Import terminé");
    process.exit(0);
  } catch (err) {
    console.error("❌ Erreur import CSV:", err);
    process.exit(1);
  }
})();
