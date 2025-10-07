import app from "../styles/app.module.css";
interface Props {
  sortBy: "name" | "id" | "base_experience";
  sortDir: "asc" | "desc";
  onChange: (k: "name" | "id" | "base_experience") => void;
  onToggleDir: () => void;
}
export default function SortControls({ sortBy, sortDir, onChange, onToggleDir }: Props) {
  return (
    <div>
      <label>
        Sort by:
        <select value={sortBy} onChange={(e) => onChange(e.target.value as any)}>
          <option value="name">Name</option>
          <option value="id">ID</option>
          <option value="base_experience">Base XP</option>
        </select>
      </label>
      <button onClick={onToggleDir} aria-label="Toggle sort direction" className={app.sortDirBtn}>
        {sortDir === "asc" ? "Asc" : "Desc"}
      </button>
    </div>
  );
}
