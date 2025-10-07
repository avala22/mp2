import styles from "../styles/app.module.css";

interface Props {
  allTypes: string[];
  selected: Set<string>;
  onToggle: (type: string) => void;
}
export default function TypeFilter({ allTypes, selected, onToggle }: Props) {
  return (
    <div className={styles.panel}>
      <div className={styles.kicker}>Filter by type</div>
      <div className={styles.filterRow}>
        {allTypes.map((t) => {
          const active = selected.has(t);
          const typeClass = (styles as any)["type-" + t] || "";
          return (
            <button
              key={t}
              onClick={() => onToggle(t)}
              className={`${styles.badge} ${typeClass} ${active ? styles.badgeActive : ""}`}
              aria-pressed={active}
              title={t}
            >
              {t}
            </button>
          );
        })}
      </div>
    </div>
  );
}
