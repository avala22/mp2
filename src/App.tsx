import { NavLink, Route, Routes, Link } from "react-router-dom";
import styles from "./styles/app.module.css";
import header from "./styles/header.module.css";
import ListView from "./pages/ListView";
import GalleryView from "./pages/GalleryView";
import DetailView from "./pages/DetailView";

export default function App() {
  return (
    <div>
      <header className={header.header}>
        <div className={header.inner}>
          <Link to="/" className={header.brand} aria-label="Go to Home">
            <div className={header.brandMark} />
            <div>PokéDex</div>
          </Link>
          <nav className={header.nav}>
            <NavLink to="/search" className={({ isActive }) => isActive ? header.linkActive : header.link}>Search</NavLink>
            <NavLink to="/gallery" className={({ isActive }) => isActive ? header.linkActive : header.link}>Gallery</NavLink>
          </nav>
        </div>
      </header>

      <main className={styles.container}>
        <Routes>
          <Route path="/" element={<GalleryView />} />
          <Route path="/search" element={<ListView />} />
          <Route path="/gallery" element={<GalleryView />} />
          <Route path="/pokemon/:id" element={<DetailView />} />
        </Routes>
      </main>
    </div>
  );
}
