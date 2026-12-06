import { useState, useEffect } from 'react'
import type { Movie } from '../types'
import type { RatedMovie } from '../types'
import { Link } from 'react-router'

function averageRating(movie: Movie): number | null {
  const reviews = movie.criticReviews ?? []
  if (reviews.length === 0) return null
  return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
}

export default function Home() {
  const [movies, setMovies] = useState<Movie[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [featuredReview, setFeaturedReview] = useState<Movie | null>(null)
  const [rated, setRated] = useState<RatedMovie[] | null>(null)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/Movies`)
      .then((response) => {
        if (!response.ok) throw new Error(`API returned ${response.status}`)
        return response.json()
      })
      .then((data: Movie[]) => setMovies(data))
      .catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    if (!movies || movies.length === 0) return

    const featuredId = (movies.find((m) => m.id === 7003) ?? movies[0]).id

    fetch(`${import.meta.env.VITE_API_URL}/api/Movies/${featuredId}`)
      .then((r) => {
        if (!r.ok) throw new Error(`API returned ${r.status}`)
        return r.json()
      })
      .then((data: Movie) => setFeaturedReview(data))
      .catch(() => setFeaturedReview(null))
  }, [movies])

  useEffect(() => {
    if (!movies) return

    Promise.all(
      movies.map(async (m) => {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/Movies/${m.id}`)
        if (!response.ok) throw new Error(`API returned ${response.status}`)
        const detail: Movie = await response.json()
        return { movie: detail, avg: averageRating(detail) }
      })
    )
      .then(setRated)
      .catch(() => setRated(null))
  }, [movies])

  if (error) return <p className="text-danger">Could not load movies: {error}</p>
  if (!movies) return <p>Loading...</p>

  const featured = movies.find((movie) => movie.id === 7003) ?? movies[0];

  const directors = Array.from(new Map(movies.map(movie => [movie.director.id, movie.director])).values())

  const topRated = (rated ?? [])
    .filter((x): x is { movie: Movie; avg: number } => x.avg !== null)
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 10)

  return (
    <>
    {/* Featured Film */}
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

      <section aria-label="Movies" className="film-red">
        <div className="container py-4 py-md-5">
          <div className="row g-4">
            {movies.map((movie) => (
              <div className="col-6 col-md-3" key={movie.id}>
                <div className="card h-100">
                  <img
                    src={movie.imageUrl}
                    alt={movie.title}
                    className="card-img-top"
                  />

                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{movie.title}</h5>

                    <p className="card-text text-secondary small">
                      {movie.genre.title}
                    </p>

                    <Link
                      to={`/movies/${movie.id}`}
                      className="btn btn-danger mt-auto"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {topRated.length > 0 && (
        <section aria-label="Top rated movies">
          <div className="container py-4 py-md-5">
            <h2 className="mb-4">Top Rated Movies</h2>
            {topRated.map(({ movie, avg }) => (
              <div key={movie.id} className="row align-items-center mb-3">
                <div className="col-4 col-md-3 text-truncate">
                  <Link to={`/movies/${movie.id}`}>{movie.title}</Link>
                </div>
                <div className="col-8 col-md-9">
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="progress flex-grow-1"
                      role="progressbar"
                      aria-label={`${movie.title} average critic rating`}
                      aria-valuenow={avg}
                      aria-valuemin={0}
                      aria-valuemax={10}
                      style={{ height: 24 }}
                    >
                      <div
                        className="progress-bar bg-danger"
                        style={{ width: `${(avg / 10) * 100}%` }}
                      />
                    </div>
                    <span className="fw-semibold" style={{ minWidth: 70 }}>
                      {avg.toFixed(1)} / 10
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-label="Directors" className="film-red">
        <div className="container py-4 py-md-5">
          <div className="row g-4">
            {directors.map((dir) => (
              <div className="col-6 col-md-2" key={dir.id}>
                <div className="">
                  <img
                    src={dir.imageUrl}
                    alt={dir.name}
                    className="rounded-circle object-fit-cover"
                    width="150"
                    height="150"
                  />

                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{dir.name}</h5>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}