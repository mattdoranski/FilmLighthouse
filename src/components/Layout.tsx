import { Link, Outlet } from 'react-router'

export default function Layout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <header className="border-bottom">
        <nav className="container py-2">
          <Link to="/">
            <img src="/FilmLighthouseBOLD.png" alt="Film Lighthouse" height="45" />
          </Link>
        </nav>
      </header>

      <main className="container flex-grow-1 py-4">
        <Outlet />
      </main>

      <footer className="border-top text-center text-secondary py-3">
        <img src="/FilmLighthouseBOLD.png" alt="" height="25" className="me-2" />
        &copy; {new Date().getFullYear()} Film Lighthouse
      </footer>
    </div>
  )
}