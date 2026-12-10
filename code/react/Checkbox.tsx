import type { InputHTMLAttributes, ReactNode } from "react";
// Requires the Metropolis stylesheet to be loaded once in your app:
//   <link href="https://cdn.jsdelivr.net/gh/rohanpaldesign/metropolis@main/dist/metropolis.min.css" rel="stylesheet">
// or, with the npm package: import "metropolis-css/metropolis.css";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** The label shown to the right of the box. */
  children: ReactNode;
}

/**
 * A single checkbox — its own yes/no, independent of any other. Built on a real
 * hidden <input type="checkbox">, so focus and keyboard toggling work for free;
 * the square and tick are drawn in CSS.
 *
 *   <Checkbox checked={a} onChange={e => setA(e.target.checked)}>
 *     push notifications
 *   </Checkbox>
 */
export function Checkbox({ children, className = "", ...rest }: CheckboxProps) {
  return (
    <label className={`c-check ${className}`.trim()}>
      <input type="checkbox" {...rest} />
      <span className="box" />
      {children}
    </label>
  );
}

/** Stack a set of related checkboxes in a column. */
export function Choices({ children }: { children: ReactNode }) {
  return <div className="c-choices">{children}</div>;
}
