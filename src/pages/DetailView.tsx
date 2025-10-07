import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { artworkUrl, fetchMaxId, fetchPokemonByIdOrName } from "../api/pokeapi";
import type { Pokemon } from "../types";
import app from "../styles/app.module.css";
import detail from "../styles/detail.module.css";

const THEME_KEYS = [
  "normal","fire","water","grass","electric","ice","fighting","poison","ground",
  "flying","psychic","bug","rock","ghost","dragon","dark","steel","fairy"
] as const;

export default function DetailView() {
  const { id: idParam } = useParams();
  const id = Number(idParam);
  const [p, setP] = useState<Pokemon | null>(null);
  const [maxId, setMaxId] = useState<number>(1010);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // fetch data and the max valid id in parallel
        const [detail, max] = await Promise.all([
          fetchPokemonByIdOrName(id),
          fetchMaxId(),
        ]);
        if (!alive) return;
        setP(detail);
        setMaxId(max);
        setLoading(false);
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message ?? "Failed to load");
        setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [id]);

  const mainType = useMemo(() => {
    if (!p) return "default";
    const t = p.types[0]?.type?.name ?? "default";
    return (THEME_KEYS as readonly string[]).includes(t) ? t : "default";
  }, [p]);

  if (loading) return <div className={app.panel}>Loading…</div>;
  if (error) return <div className={app.error}>{error}</div>;
  if (!p) return null;

  // Safe wrap using maxId from actual list
  const prev = id <= 1 ? maxId : id - 1;
  const next = id >= maxId ? 1 : id + 1;

  return (
    <div className={`${detail.wrap} ${detail["theme-"+mainType]}`}>
      <div className={detail.card}>
        <div className={detail.header}>
          <div>
            <div className={detail.kicker}>#{p.id}</div>
            <h2 className={detail.title}>{p.name}</h2>
            <div className={detail.typeRow}>
              {p.types.map((t) => (
                <span key={t.type.name} className={`${detail.type} ${detail["badge-"+t.type.name] ?? ""}`}>
                  {t.type.name}
                </span>
              ))}
            </div>
          </div>
          <img className={detail.art} src={artworkUrl(p.id)} alt={`${p.name} artwork`} width={240} height={240} />
        </div>

        <div className={detail.grid}>
          <div className={detail.panel}>
            <div className={detail.panelTitle}>Basics</div>
            <div>Height: <strong>{p.height}</strong></div>
            <div>Weight: <strong>{p.weight}</strong></div>
            {p.base_experience != null && <div>Base XP: <strong>{p.base_experience}</strong></div>}
          </div>

          <div className={detail.panel}>
            <div className={detail.panelTitle}>Abilities</div>
            <div className={detail.chips}>
              {p.abilities.map(a => <span key={a.ability.name} className={detail.chip}>{a.ability.name}</span>)}
            </div>
          </div>

          <div className={detail.panel}>
            <div className={detail.panelTitle}>Stats</div>
            <ul className={detail.stats}>
              {p.stats.map(s => <li key={s.stat.name}><span>{s.stat.name}</span><b>{s.base_stat}</b></li>)}
            </ul>
          </div>
        </div>

        <div className={detail.navRow}>
          <Link to={`/pokemon/${prev}`} className={detail.navBtn}>← Previous</Link>
          <Link to={`/pokemon/${next}`} className={detail.navBtn}>Next →</Link>
        </div>
      </div>
    </div>
  );
}
