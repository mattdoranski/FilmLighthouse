import { useParams } from 'react-router'

export default function MovieDetail() {
  const { id } = useParams()

  return (
    <div>
      <h1>Movie Detail</h1>
      <p>Movie ID: {id}</p>
    </div>
  )
}