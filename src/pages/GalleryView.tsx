import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { fetchPokemonList, fetchTypeDetail, fetchTypeIndex, extractIdFromUrl } from "../api/pokeapi";
import TypeFilter from "../components/TypeFilter";
import PokemonCard from "../components/PokemonCard";
import styles from "../styles/app.module.css";
import grid from "../styles/grid.module.css";

interface Row { id: number; name: string }
export default function GalleryView() {
  const [all, setAll] = useState<Row[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [allow, setAllow] = useState<Set<string> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [list, tIdx] = await Promise.all([ fetchPokemonList(300, 0), fetchTypeIndex() ]);
        const base = list.results.map((r) => ({ id: extractIdFromUrl(r.url), name: r.name }));
        if (!alive) return;
        setAll(base);
        const tnames = tIdx.results.map(r => r.name).filter(n => !["unknown","shadow"].includes(n));
        setTypes(tnames);
        setLoading(false);
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message ?? "Failed to load");
        setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (selected.size === 0) { setAllow(null); return; }
      const nameSets: Set<string>[] = [];
      for (const t of Array.from(selected)) {
        try {
          const td = await fetchTypeDetail(t);
          nameSets.push(new Set(td.pokemon.map(p => p.pokemon.name)));
        } catch {}
      }
      if (!alive) return;
      const union = new Set<string>();
      nameSets.forEach(s => s.forEach(n => union.add(n)));
      setAllow(union);
    })();
    return () => { alive = false; };
  }, [selected]);

  const shown = useMemo(() => (!allow ? all : all.filter(r => allow.has(r.name))), [all, allow]);

  function toggle(t: string) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t); else next.add(t);
      return next;
    });
  }

  return (
    <div>
      <div className={styles.tabs}>
        <NavLink to="/search" className={({isActive}) => isActive ? `${styles.tab} ${styles.tabActive}` : styles.tab}>Search</NavLink>
        <NavLink to="/gallery" className={({isActive}) => isActive ? `${styles.tab} ${styles.tabActive}` : styles.tab}>Gallery</NavLink>
      </div>

      <h2 className={styles.sectionTitle}>Gallery</h2>
      <div className={styles.controls}>
        <TypeFilter allTypes={types} selected={selected} onToggle={toggle} />
      </div>

      {loading && <div className={styles.panel}>Loading…</div>}
      {error && <div className={styles.error}>{error}</div>}

      <div className={grid.grid}>
        {shown.map((r) => (
          <PokemonCard key={r.id} id={r.id} name={r.name} />
        ))}
      </div>
    </div>
  );
}
