import { useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { useParams, Link } from 'react-router'
import type { Movie } from '../types'

function formatRuntime(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return hours > 0 ? `${hours}h ${mins}min` : `${mins}min`
}

function formatDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="row border-bottom py-2">
      <dt className="col-sm-3">{label}</dt>
      <dd className="col-sm-9 fs-5 mb-0">{children}</dd>
    </div>
  )
}

export default function MovieDetail() {
  const { id } = useParams()
  const [movie, setMovie] = useState<Movie | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setMovie(null)
    setError(null)

    fetch(`${import.meta.env.VITE_API_URL}/api/Movies/${id}`)
      .then((response) => {
        if (response.status === 404 || response.status === 204)
          throw new Error('Movie not found')
        if (!response.ok) throw new Error(`API returned ${response.status}`)
        return response.json()
      })
      .then((data: Movie) => setMovie(data))
      .catch((err) => setError(err.message))
  }, [id])

  if (error) return <p className="text-danger">{error}</p>
  if (!movie) return <p>Loading...</p>

  const reviews = movie.criticReviews ?? []

  return (
    <>
      <div className="container py-4">
        <h1>{movie.title}</h1>
        <hr />

        <div className="row">
          <div className="col-md-3 mb-3">
            <img src={movie.imageUrl} alt={movie.title} className="img-fluid" />
          </div>

          <div className="col-md-7 mb-3">
            <dl>
              <DetailRow label="Synopsis">
                <span className="fs-6">{movie.synopsis}</span>
              </DetailRow>
              <DetailRow label="Genre">{movie.genre.title}</DetailRow>
              <DetailRow label="Rating">{movie.audienceRating.title}</DetailRow>
              <DetailRow label="Runtime">{formatRuntime(movie.runtime)}</DetailRow>
              <DetailRow label="Release Date">{formatDate(movie.releaseDate)}</DetailRow>
              <DetailRow label="Published Reviews">{reviews.length}</DetailRow>
            </dl>
            <Link to="/">Back to Browse</Link>
          </div>

          <div className="col-md-2 mb-3">
            <h2 className="fs-6 fw-bold">Director</h2>
            <p className="fs-5">{movie.director.name}</p>
            <img
              src={movie.director.imageUrl}
              alt={movie.director.name}
              className="img-fluid"
            />
          </div>
        </div>

        <h2 className="mt-4">Critic Reviews</h2>
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review.id} className="border-bottom py-3">
              <strong>{review.user?.name ?? 'Anonymous critic'}</strong>
              <span className="ms-2 text-secondary">{review.rating}/10</span>
              <p className="mb-0">{review.description}</p>
            </div>
          ))
        ) : (
          <p className="text-secondary">No reviews yet.</p>
        )}
      </div>
    </>
  )
}