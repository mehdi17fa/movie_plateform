export const getPosterUrl = (posterPath) => {
  if (!posterPath) {
    return "https://via.placeholder.com/300x450?text=No+Image";
  }
  return `https://image.tmdb.org/t/p/w500${posterPath}`;
};
