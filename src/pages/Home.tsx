import { useState, useEffect } from 'react'
import type { Movie } from '../types'
import { Link } from 'react-router'

export default function Home() {
  const [movies, setMovies] = useState<Movie[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/Movies`)
      .then((response) => {
        if (!response.ok) throw new Error(`API returned ${response.status}`)
        return response.json()
      })
      .then((data: Movie[]) => setMovies(data))
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <p className="text-danger">Could not load movies: {error}</p>
  if (!movies) return <p>Loading...</p>

  return (
    <>
      <h1 className="pb-3">Movies</h1>
      {movies.map((movie) => (
        <div key={movie.id} className="mb-4">
          <h2>{movie.title}</h2>
          <p>{movie.synopsis}</p>
          <p>Genre: {movie.genre.title}</p>
          <p><Link to={`/movies/${movie.id}`}>View</Link></p>
        </div>
      ))}

    </>
  )
}