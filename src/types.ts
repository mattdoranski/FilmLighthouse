export interface Movie {
  id: number
  title: string
  synopsis: string
  runtime: number
  releaseDate: string // "YYYY-MM-DD"
  imageUrl: string
  genreId: number
  audienceRatingId: number
  directorId: number
  genre: Genre
  audienceRating: AudienceRating
  director: Director
  criticReviews: CriticReview[] | null
}

export interface Genre {
  id: number
  title: string
}

export interface AudienceRating {
  id: number
  title: string
}

export interface Director {
  id: number
  name: string
  imageUrl: string
}

export interface User {
  name: string
}

export interface CriticReview {
  id: number
  movieId: number
  description: string
  rating: number
  isPublished: boolean
  createdBy: string
  createdDate: string // "YYYY-MM-DD"
  user: User
}

export interface RatedMovie {
  movie: Movie
  avg: number | null
}