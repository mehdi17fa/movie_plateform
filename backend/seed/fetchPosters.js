require("dotenv").config();
const mongoose = require("mongoose");
const axios = require("axios");
const Movie = require("../models/Movie");

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_SEARCH_URL = "https://api.themoviedb.org/3/search/movie";

function extractYear(title) {
  const match = title.match(/\((\d{4})\)/);
  return match ? Number(match[1]) : null;
}

async function fetchPoster(title, year) {
  if (!TMDB_API_KEY) return null;
  
  try {
    const res = await axios.get(TMDB_SEARCH_URL, {
      params: {
        api_key: TMDB_API_KEY,
        query: title.replace(/\(\d{4}\)/, "").trim(),
        year: year || undefined
      }
    });

    if (res.data.results && res.data.results.length > 0) {
      return res.data.results[0].poster_path || null;
    }
    return null;
  } catch (err) {
    console.error("TMDB error for:", title, err.message);
    return null;
  }
}

async function fetchAllPosters() {
  try {
    const movies = await Movie.find({ posterPath: { $in: [null, ""] } })
      .sort({ movieId: 1 });
    
    console.log(`📸 Found ${movies.length} movies without posters`);
    
    let updated = 0;
    let failed = 0;
    
    for (let i = 0; i < movies.length; i++) {
      const movie = movies[i];
      const year = movie.year || extractYear(movie.title);
      
      const posterPath = await fetchPoster(movie.title, year);
      
      if (posterPath) {
        await Movie.updateOne(
          { movieId: movie.movieId },
          { $set: { posterPath } }
        );
        updated++;
      } else {
        failed++;
      }
      
      // Progress update every 100 movies
      if ((i + 1) % 100 === 0) {
        console.log(`✅ Processed ${i + 1}/${movies.length} movies (${updated} updated, ${failed} failed)`);
      }
      
      // Small delay to avoid rate limiting (40 requests per 10 seconds = TMDB limit)
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    
    console.log(`\n🎬 Finished! Updated ${updated} posters, ${failed} failed`);
  } catch (err) {
    console.error("❌ Error:", err);
  }
}

// 🚀 EXECUTION
(async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/movie_platform");
    console.log("✅ MongoDB connecté");
    
    await fetchAllPosters();
    
    process.exit(0);
  } catch (err) {
    console.error("❌ Erreur:", err);
    process.exit(1);
  }
})();
