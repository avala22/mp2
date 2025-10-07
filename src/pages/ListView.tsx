import { useEffect, useMemo, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { fetchPokemonByIdOrName, fetchPokemonList, extractIdFromUrl } from "../api/pokeapi";
import SearchBar from "../components/SearchBar";
import styles from "../styles/app.module.css";
import list from "../styles/list.module.css";
import useDebounce from "../hooks/useDebounce";

type SortKey = "name" | "id" | "attack" | "hp";

interface Row {
  id: number;
  name: string;
  base_experience?: number;
  hp?: number;
  attack?: number;
}

function normalize(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
function looseMatch(name: string, q: string) {
  if (!q) return true;
  const nq = normalize(q);
  if (/^\d+$/.test(nq)) return name === nq || name.includes(nq); // numeric -> allow id search upstream
  const tokens = nq.split(" ").filter(Boolean);
  const nname = normalize(name);
  return tokens.every(t => nname.includes(t));
}

export default function ListView() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const dq = useDebounce(q, 100);
  const [sortBy, setSortBy] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const list = await fetchPokemonList(1000, 0);
        const base: Row[] = list.results.map((r) => ({ id: extractIdFromUrl(r.url), name: r.name }));
        // Enrich first N for stats (hp/attack) so new sorts have data
        const N = 120;
        const enriched = await Promise.all(
          base.slice(0, N).map(async (b) => {
            try {
              const p = await fetchPokemonByIdOrName(b.id);
              const hp = p.stats.find(s => s.stat.name === "hp")?.base_stat;
              const attack = p.stats.find(s => s.stat.name === "attack")?.base_stat;
              return { ...b, base_experience: p.base_experience, hp, attack };
            } catch {
              return b;
            }
          })
        );
        const byId = new Map(enriched.map(e => [e.id, e] as const));
        const merged = base.map(b => byId.get(b.id) ?? b);
        if (!alive) return;
        setRows(merged);
        setLoading(false);
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message ?? "Failed to load");
        setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const filtered = useMemo(() => {
    const data = dq
      ? rows.filter(r => looseMatch(r.name, dq) || String(r.id).includes(dq.trim()))
      : rows.slice();
    data.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortBy === "name") return a.name.localeCompare(b.name) * dir;
      const av = (a as any)[sortBy] ?? -1;
      const bv = (b as any)[sortBy] ?? -1;
      if (av === bv) return (a.id - b.id) * dir;
      return (av - bv) * dir;
    });
    return data;
  }, [rows, dq, sortBy, sortDir]);

  return (
    <div>
      <div className={styles.tabs}>
        <NavLink to="/search" className={({isActive}) => isActive ? `${styles.tab} ${styles.tabActive}` : styles.tab}>Search</NavLink>
        <NavLink to="/gallery" className={({isActive}) => isActive ? `${styles.tab} ${styles.tabActive}` : styles.tab}>Gallery</NavLink>
      </div>

      <h2 className={styles.sectionTitle}>Search</h2>
      <div className={styles.controls}>
        <SearchBar value={q} onChange={setQ} placeholder="Search Pokémon by name or id" />
        <div>
          <label>
            Sort by:
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)}>
              <option value="name">Name</option>
              <option value="id">ID</option>
              <option value="attack">Power (Attack)</option>
              <option value="hp">Health (HP)</option>
            </select>
          </label>
          <button onClick={() => setSortDir(s => s === "asc" ? "desc" : "asc")} aria-label="Toggle sort direction" className={styles.sortDirBtn}>
            {sortDir === "asc" ? "Asc" : "Desc"}
          </button>
        </div>
      </div>

      {loading && <div className={styles.panel}>Loading…</div>}
      {error && <div className={styles.error}>{error}</div>}

      <ul className={list.ul} role="list">
        {filtered.map((r) => (
          <li key={r.id} className={list.row}>
            <Link to={`/pokemon/${r.id}`} className={list.link}>
              <img
                className={list.thumb}
                loading="lazy"
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${r.id}.png`}
                alt=""
                width={48}
                height={48}
              />
              <span className={list.name}>{r.name}</span>
              <span className={list.meta}>
                #{r.id}
                {typeof r.attack === "number" ? ` • ATK ${r.attack}` : ""}
                {typeof r.hp === "number" ? ` • HP ${r.hp}` : ""}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
