import { Link } from "react-router-dom";
import type { Pokemon } from "../types";
import { artworkUrl } from "../api/pokeapi";
import card from "../styles/card.module.css";

interface MinimalPokemon { id: number; name: string; types?: Pokemon["types"]; }
export default function PokemonCard({ id, name, types }: MinimalPokemon) {
  return (
    <Link to={`/pokemon/${id}`} className={card.card} aria-label={`Open ${name} details`}>
      <div className={card.thumbWrap}>
        <img className={card.thumb} loading="lazy" src={artworkUrl(id)} alt={`${name} artwork`} />
      </div>
      <div className={card.meta}>
        <div>
          <div className={card.name}>{name}</div>
          {types && (
            <div className={card.typeRow}>
              {types.map((t) => (
                <span key={t.type.name} className={card.type}>{t.type.name}</span>
              ))}
            </div>
          )}
        </div>
        <div className={card.id}>#{id}</div>
      </div>
    </Link>
  );
}
