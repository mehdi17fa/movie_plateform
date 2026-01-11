const express = require("express");
const axios = require("axios");
const Movie = require("../models/Movie");
const router = express.Router();

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_SEARCH_URL = `${TMDB_BASE_URL}/search/movie`;

// Helper function to fetch poster from TMDB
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

// Fetch posters for movies missing them (batch processing)
async function fetchMissingPosters(movies, batchSize = 20) {
  if (!TMDB_API_KEY) return movies;
  
  const moviesToUpdate = [];
  const moviesWithPosters = [];
  
  // Separate movies with and without posters
  for (const movie of movies) {
    if (!movie.posterPath) {
      moviesToUpdate.push(movie);
    } else {
      moviesWithPosters.push(movie);
    }
  }
  
  // Process in batches to avoid rate limits
  for (let i = 0; i < Math.min(moviesToUpdate.length, batchSize); i++) {
    const movie = moviesToUpdate[i];
    const posterPath = await fetchPoster(movie.title, movie.year);
    
    if (posterPath) {
      movie.posterPath = posterPath;
      // Update in database
      await Movie.updateOne(
        { movieId: movie.movieId },
        { $set: { posterPath } }
      ).catch(err => console.error("Error updating poster:", err));
    }
    
    moviesWithPosters.push(movie);
    
    // Small delay to avoid rate limiting
    if (i < moviesToUpdate.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  // Return movies with fetched posters first, then others
  return moviesWithPosters;
}

router.get("/", async (req, res) => {
  try {
    // First, try to get movies from database
    let movies = await Movie.find()
      .sort({ movieId: 1 })
      .lean(); // Use lean() for better performance
    
    // If database is empty or no movies, fetch from TMDB API
    if (!movies || movies.length === 0) {
      if (!TMDB_API_KEY) {
        return res.status(500).json({ 
          error: "TMDB_API_KEY not configured. Please set it in your .env file." 
        });
      }

      // Fetch genre list from TMDB
      const genreResponse = await axios.get(`${TMDB_BASE_URL}/genre/movie/list`, {
        params: { api_key: TMDB_API_KEY }
      });
      const genreMap = {};
      genreResponse.data.genres.forEach(genre => {
        genreMap[genre.id] = genre.name;
      });

      // Fetch popular movies from TMDB
      const tmdbResponse = await axios.get(`${TMDB_BASE_URL}/movie/popular`, {
        params: {
          api_key: TMDB_API_KEY,
          page: 1
        }
      });

      // Transform TMDB movies to match our schema
      movies = tmdbResponse.data.results.map((tmdbMovie) => {
        const genreNames = tmdbMovie.genre_ids
          ? tmdbMovie.genre_ids.map(id => genreMap[id]).filter(Boolean).join("|")
          : "";
        
        return {
          movieId: tmdbMovie.id,
          title: tmdbMovie.title,
          genres: genreNames,
          year: tmdbMovie.release_date ? new Date(tmdbMovie.release_date).getFullYear() : null,
          posterPath: tmdbMovie.poster_path
        };
      });

      // Optionally save to database for future use
      try {
        await Movie.insertMany(movies, { ordered: false });
      } catch (err) {
        // Ignore duplicate key errors
        console.log("Some movies may already exist in database");
      }
    } else {
      // Fetch missing posters for the first visible batch (synchronously for immediate results)
      const moviesWithoutPosters = movies.filter(m => !m.posterPath);
      if (moviesWithoutPosters.length > 0 && TMDB_API_KEY) {
        // Fetch posters for first 30 movies to show images immediately
        const moviesToFetch = moviesWithoutPosters.slice(0, 30);
        const updatedMovies = await fetchMissingPosters(moviesToFetch, 30);
        
        // Merge updated movies back into the main array
        const updatedMap = new Map(updatedMovies.map(m => [m.movieId, m]));
        movies = movies.map(m => updatedMap.get(m.movieId) || m);
        
        // Continue fetching more in background
        if (moviesWithoutPosters.length > 30) {
          fetchMissingPosters(moviesWithoutPosters.slice(30, 100), 70).catch(err => {
            console.error("Error fetching posters in background:", err);
          });
        }
      }
    }

    res.json(movies);
  } catch (error) {
    console.error("Error fetching movies:", error);
    res.status(500).json({ 
      error: "Failed to fetch movies",
      message: error.message 
    });
  }
});

module.exports = router;
