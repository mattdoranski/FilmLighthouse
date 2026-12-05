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

  const featured = movies.find((movie) => movie.id === 7003) ?? movies[0];

  return (
    <>
      <section aria-label="Featured film" className="border-bottom pb-4 mb-4">
        <div className="row g-4 align-items-stretch">
          <div className="col-md-7">
            <div className="ratio ratio-16x9 rounded overflow-hidden">
              <img
                src={featured.imageUrl}
                alt={featured.title}
                className="object-fit-cover"
              />
            </div>
          </div>

          <div className="col-md-5 d-flex flex-column justify-content-between">
            <div>
              <span className="badge text-bg-danger text-uppercase">Featured Film</span>
              <h2 className="mt-3 text-uppercase fw-bold">{featured.title}</h2>
              <p className="text-secondary">{featured.synopsis}</p>
              <Link to={`/movies/${featured.id}`} className="btn btn-danger">
                View Details
              </Link>
            </div>

            <div className="d-flex align-items-center justify-content-end gap-3 border-top pt-3 mt-3">
              <span className="fw-semibold">{featured.director.name}</span>
              <img
                src={featured.director.imageUrl}
                alt={featured.director.name}
                width={56}
                height={56}
                className="rounded-circle object-fit-cover"
              />
            </div>
          </div>
        </div>
      </section>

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