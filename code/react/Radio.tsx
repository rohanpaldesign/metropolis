import { createContext, useContext, useId } from "react";
import type { ReactNode } from "react";
// Requires the Metropolis stylesheet to be loaded once in your app:
//   <link href="https://cdn.jsdelivr.net/gh/rohanpaldesign/metropolis@main/dist/metropolis.min.css" rel="stylesheet">
// or, with the npm package: import "metropolis-css/metropolis.css";

interface RadioGroupCtx {
  name: string;
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
}
const Ctx = createContext<RadioGroupCtx | null>(null);

export interface RadioGroupProps {
  /** The currently selected value. */
  value: string;
  onChange: (next: string) => void;
  /** Shared name for the native group; auto-generated if omitted. */
  name?: string;
  disabled?: boolean;
  children: ReactNode;
}

/**
 * One-of-many choice. Wrap a set of <Radio> in a <RadioGroup>; only one can be
 * on, and selecting another releases the one before it. Remember a radio group
 * can't go back to "nothing selected" — add an explicit option for that if the
 * user needs it.
 */
export function RadioGroup({
  value,
  onChange,
  name,
  disabled,
  children,
}: RadioGroupProps) {
  const auto = useId();
  return (
    <Ctx.Provider value={{ name: name ?? auto, value, onChange, disabled }}>
      <div className="c-choices" role="radiogroup">
        {children}
      </div>
    </Ctx.Provider>
  );
}

export interface RadioProps {
  /** The value this option sets when chosen. */
  value: string;
  disabled?: boolean;
  children: ReactNode;
}

export function Radio({ value, disabled, children }: RadioProps) {
  const g = useContext(Ctx);
  if (!g) throw new Error("<Radio> must be used inside <RadioGroup>");
  return (
    <label className="c-radio">
      <input
        type="radio"
        name={g.name}
        checked={g.value === value}
        disabled={disabled ?? g.disabled}
        onChange={() => g.onChange(value)}
      />
      <span className="dot" />
      {children}
    </label>
  );
}
