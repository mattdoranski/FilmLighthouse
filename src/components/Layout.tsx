import { Link, Outlet } from 'react-router'

export default function Layout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <header className="film-header">
        <nav className="container py-3">
          <Link to="/">
            <img src="/FilmLighthouseBOLD.png" alt="Film Lighthouse" height="45" />
          </Link>
        </nav>
      </header>

      <main className="flex-grow-1">
        <Outlet />
      </main>

      <footer className="film-footer text-center text-secondary py-3">
        <img src="/FilmLighthouseBOLD.png" alt="" height="25" className="me-2" />
        &copy; {new Date().getFullYear()} Film Lighthouse
      </footer>
    </div>
  )
}