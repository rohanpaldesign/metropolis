import type { ButtonHTMLAttributes, ReactNode } from "react";
// Requires the Metropolis stylesheet to be loaded once in your app:
//   <link href="https://cdn.jsdelivr.net/gh/rohanpaldesign/metropolis@main/dist/metropolis.min.css" rel="stylesheet">
// or, with the npm package: import "metropolis-css/metropolis.css";

export interface LinkButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/**
 * A text-only, low-weight button in the accent colour, with no box — for
 * secondary actions like "cancel" beside a primary button.
 */
export function LinkButton({
  className = "",
  children,
  ...rest
}: LinkButtonProps) {
  return (
    <button className={`c-link ${className}`.trim()} {...rest}>
      {children}
    </button>
  );
}
