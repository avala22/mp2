import { ChangeEvent } from "react";
import app from "../styles/app.module.css";

interface Props { value: string; onChange: (value: string) => void; placeholder?: string; }
export default function SearchBar({ value, onChange, placeholder }: Props) {
  const handle = (e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value);
  return (
    <div className={app.panel + " " + app.inputWrap}>
      <input
        aria-label="Search"
        className={app.input}
        value={value}
        onChange={handle}
        placeholder={placeholder ?? "Search..."}
      />
    </div>
  );
}
