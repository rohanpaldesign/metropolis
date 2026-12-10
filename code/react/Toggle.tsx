import { useId } from "react";
// Requires the Metropolis stylesheet to be loaded once in your app:
//   <link href="https://cdn.jsdelivr.net/gh/rohanpaldesign/metropolis@main/dist/metropolis.min.css" rel="stylesheet">
// or, with the npm package: import "metropolis-css/metropolis.css";

export interface ToggleProps {
  /** Controlled on/off state. */
  checked: boolean;
  onChange: (next: boolean) => void;
  /** Words shown beside the track; defaults to "on" / "off". */
  labels?: { on: string; off: string };
  disabled?: boolean;
  /** Accessible name for the switch (visually the state word names it too). */
  "aria-label"?: string;
  className?: string;
}

/**
 * Metropolis toggle switch — an honest on or off. The track is an outline when
 * off and fills with the accent when on; the word beside it names the state.
 * Uses role="switch" so assistive tech hears the state.
 */
export function Toggle({
  checked,
  onChange,
  labels = { on: "on", off: "off" },
  disabled = false,
  className = "",
  ...aria
}: ToggleProps) {
  const id = useId();
  const cls = ["c-toggle", checked && "on", disabled && "disabled", className]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={aria["aria-label"]}
      aria-labelledby={aria["aria-label"] ? undefined : `${id}-state`}
      disabled={disabled}
      className={cls}
      onClick={() => !disabled && onChange(!checked)}
      style={{ background: "none", border: 0, padding: 0, font: "inherit" }}
    >
      <span className="track">
        <span className="thumb" />
      </span>
      <span className="state" id={`${id}-state`}>
        {checked ? labels.on : labels.off}
      </span>
    </button>
  );
}
