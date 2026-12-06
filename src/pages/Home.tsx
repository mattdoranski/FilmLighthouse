import { useState, useEffect } from 'react'
import type { Movie } from '../types'
import type { RatedMovie } from '../types'
import type { Director } from '../types'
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

  if (error)
    return (
      <div className="container py-4">
        <p className="text-danger">Could not load movies: {error}</p>
      </div>
    )
  if (!movies)
    return (
      <div className="container py-4">
        <p>Loading...</p>
      </div>
    )

  const featured = movies.find((movie) => movie.id === 7003) ?? movies[0];

  const directors = Array.from(new Map(movies.map(movie => [movie.director.id, movie.director])).values())

  const topRated = (rated ?? [])
    .filter((x): x is { movie: Movie; avg: number } => x.avg !== null)
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 10)

  const avgById = new Map((rated ?? []).map((r) => [r.movie.id, r.avg]))

  const topDirectors = Array.from(
    (rated ?? [])
      .filter((x): x is { movie: Movie; avg: number } => x.avg !== null)
      .reduce((map, { movie, avg }) => {
        const entry = map.get(movie.director.id) ?? {
          director: movie.director,
          scores: [] as number[],
        }
        entry.scores.push(avg)
        map.set(movie.director.id, entry)
        return map
      }, new Map<number, { director: Director; scores: number[] }>())
      .values()
  )
    .map(({ director, scores }) => ({
      director,
      avg: scores.reduce((sum, n) => sum + n, 0) / scores.length,
      filmCount: scores.length,
    }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 6)

  return (
    <>
      <section aria-label="Featured film" className="border-bottom pb-4 mb-4">
        <div className="container py-4">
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
        </div>
      </section>

      <section aria-label="Movies" className="film-red">
        <div className="container py-4 py-md-5">
          <div className="d-flex flex-nowrap gap-3 overflow-x-auto pb-3">
            {movies.map((movie) => {
              const avg = avgById.get(movie.id)

              return (
                <div className="card flex-shrink-0" style={{ width: 200 }} key={movie.id}>
                  <img
                    src={movie.imageUrl}
                    alt={movie.title}
                    className="card-img-top"
                  />

                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{movie.title}</h5>

                    <p className="card-text text-secondary small mb-1">
                      {movie.genre.title}
                    </p>

                    <p className="card-text fw-semibold">
                      {avg === undefined ? ''
                        : avg === null ? 'No ratings yet'
                        : `${avg.toFixed(1)} / 10`}
                    </p>

                    <Link
                      to={`/movies/${movie.id}`}
                      className="btn btn-danger mt-auto"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              )
            })}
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
          <div className="d-flex flex-nowrap gap-4 overflow-x-auto pb-3">
            {directors.map((dir) => (
              <div className="flex-shrink-0 text-center" style= {{width: 150}} key={dir.id}>
                <img
                  src={dir.imageUrl}
                  alt={dir.name}
                  className="rounded-circle object-fit-cover"
                  width="150"
                  height="150"
                />
                <h5 className="mt-2 fs-6">{dir.name}</h5>
              </div>
            ))}
          </div>
        </div>
      </section>

      {topDirectors.length > 0 && (
        <section aria-label="Top rated directors">
          <div className="container py-4 py-md-5">
            <h2 className="mb-4">Top Rated Directors</h2>
            {topDirectors.map(({ director, avg, filmCount }) => (
              <div key={director.id} className="row align-items-center mb-3">
                <div className="col-5 col-md-4">
                  <div className="d-flex align-items-center gap-2">
                    <img
                      src={director.imageUrl}
                      alt={director.name}
                      width={40}
                      height={40}
                      className="rounded-circle object-fit-cover flex-shrink-0"
                    />
                    <div className="text-truncate">
                      <div className="fw-semibold text-truncate">{director.name}</div>
                      <div className="small text-secondary">
                        {filmCount} {filmCount === 1 ? 'film' : 'films'} rated
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-7 col-md-8">
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="progress flex-grow-1"
                      role="progressbar"
                      aria-label={`${director.name} average critic rating`}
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
    </>
  )
}