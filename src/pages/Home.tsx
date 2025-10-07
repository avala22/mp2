import { Link } from "react-router-dom";
import home from "../styles/home.module.css";

export default function Home() {
  return (
    <div className={home.wrap}>
      <h1 className={home.title}>Welcome to your PokéDex</h1>
      <p className={home.subtitle}>Pick a mode to explore.</p>
      <div className={home.grid}>
        <Link to="/search" className={home.card} aria-label="Go to Search">
          <div className={home.emoji}>🔎</div>
          <div className={home.label}>Search</div>
          <div className={home.desc}>Find Pokémon by name and sort results</div>
        </Link>
        <Link to="/gallery" className={home.card} aria-label="Go to Gallery">
          <div className={home.emoji}>🖼️</div>
          <div className={home.label}>Gallery</div>
          <div className={home.desc}>Browse artwork and filter by types</div>
        </Link>
      </div>
    </div>
  );
}
