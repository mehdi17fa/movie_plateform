const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const mongoose = require("mongoose");
const Movie = require("../models/Movie");

const csvPath = path.join(__dirname, "../data/movies.csv");

function extractYear(title) {
  const match = title.match(/\((\d{4})\)/);
  return match ? Number(match[1]) : null;
}

async function importCsv() {
  const movies = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on("data", (row) => {
        const year = extractYear(row.title);
        
        movies.push({
          movieId: Number(row.movieId),
          title: row.title,
          genres: row.genres || "",
          year,
          posterPath: null // Will be fetched later if needed
        });
      })
      .on("end", async () => {
        try {
          await Movie.deleteMany();
          // Insert in batches to avoid memory issues
          const batchSize = 1000;
          for (let i = 0; i < movies.length; i += batchSize) {
            const batch = movies.slice(i, i + batchSize);
            await Movie.insertMany(batch, { ordered: false });
            console.log(`✅ Imported ${Math.min(i + batchSize, movies.length)} / ${movies.length} movies`);
          }
          console.log(`🎬 ${movies.length} films importés`);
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
