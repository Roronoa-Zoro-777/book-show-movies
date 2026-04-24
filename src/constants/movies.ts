export interface Movie {
  id: number;
  title?: string;
  name?: string; // For TV shows
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date?: string;
  first_air_date?: string; // For TV shows
  vote_average: number;
  genre_ids: number[];
  media_type?: "movie" | "tv";
}

export const DUMMY_MOVIES: Movie[] = [
  {
    id: 1,
    title: "The Dark Knight",
    overview: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    poster_path: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDp9QmSbmM94VqO9pU4.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/original/nMK9tY46Yy996p6p6p6p6p6p6p6.jpg",
    release_date: "2008-07-16",
    vote_average: 8.5,
    genre_ids: [28, 80, 18]
  },
  {
    id: 2,
    title: "Inception",
    overview: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
    poster_path: "https://image.tmdb.org/t/p/w500/9gk7Fn9sVAsS9Te6B1M1FGqMRM3.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/original/s3TBrjBvS7uvUfS0n1p6p6p6p6p.jpg",
    release_date: "2010-07-15",
    vote_average: 8.3,
    genre_ids: [28, 878, 12]
  },
  {
    id: 3,
    title: "Interstellar",
    overview: "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.",
    poster_path: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlSv2rP.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/original/xJHbt7uY8vS6p6p6p6p6p6p6p6.jpg",
    release_date: "2014-11-05",
    vote_average: 8.4,
    genre_ids: [12, 18, 878]
  },
  {
    id: 4,
    title: "Pulp Fiction",
    overview: "The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.",
    poster_path: "https://image.tmdb.org/t/p/w500/d5iIl9h9btztm9p6p6p6p6p6p6.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/original/sua6p6p6p6p6p6p6p6p6p6p6p6.jpg",
    release_date: "1994-09-10",
    vote_average: 8.9,
    genre_ids: [53, 80]
  },
  {
    id: 5,
    title: "The Matrix",
    overview: "A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.",
    poster_path: "https://image.tmdb.org/t/p/w500/f89U3z9p6p6p6p6p6p6p6p6p6.jpg",
    backdrop_path: "https://image.tmdb.org/t/p/original/l6p6p6p6p6p6p6p6p6p6p6p6p6.jpg",
    release_date: "1999-03-30",
    vote_average: 8.2,
    genre_ids: [28, 878]
  }
];

// Add more dummy movies to reach 20+
for (let i = 6; i <= 25; i++) {
  DUMMY_MOVIES.push({
    ...DUMMY_MOVIES[i % 5],
    id: i,
    title: `${DUMMY_MOVIES[i % 5].title} ${i}`,
  });
}
