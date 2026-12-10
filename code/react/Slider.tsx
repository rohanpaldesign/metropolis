import type { InputHTMLAttributes, ReactNode } from "react";
// Requires the Metropolis stylesheet to be loaded once in your app:
//   <link href="https://cdn.jsdelivr.net/gh/rohanpaldesign/metropolis@main/dist/metropolis.min.css" rel="stylesheet">
// or, with the npm package: import "metropolis-css/metropolis.css";

export interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Accessible name — the track has no text of its own. */
  "aria-label": string;
  /** Stretch to the row width (a phone control). */
  fullWidth?: boolean;
  /** Optional live readout rendered beside the track. */
  readout?: ReactNode;
}

/**
 * A thin track with a square accent thumb, for an approximate, felt value. If
 * the exact number matters, pass `readout` to show it live — or use a text
 * field instead. Controlled via `value` / `onChange`, the React way.
 *
 *   <Slider aria-label="Volume" min={0} max={100} value={v}
 *           onChange={e => setV(+e.target.value)} readout={v} />
 */
export function Slider({
  fullWidth,
  readout,
  className = "",
  ...rest
}: SliderProps) {
  const input = (
    <input
      type="range"
      className={["c-slider", fullWidth && "fw", className]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    />
  );
  if (readout == null) return input;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
      {input}
      <span style={{ color: "var(--subtle)", fontVariantNumeric: "tabular-nums" }}>
        {readout}
      </span>
    </span>
  );
}
