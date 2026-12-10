import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useTilt } from "./useTilt";
// Requires the Metropolis stylesheet to be loaded once in your app:
//   <link href="https://cdn.jsdelivr.net/gh/rohanpaldesign/metropolis@main/dist/metropolis.min.css" rel="stylesheet">
// or, with the npm package: import "metropolis-css/metropolis.css";

export type ButtonVariant = "outline" | "accent";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "outline" (default) for ordinary actions, "accent" for the one primary action on a surface. */
  variant?: ButtonVariant;
  /** Optional leading icon (an svg or icon element). */
  icon?: ReactNode;
  /** Stretch to the container width (phone primary actions, form footers). */
  fullWidth?: boolean;
  /** Turn off the 3D press tilt. Tilt already respects prefers-reduced-motion. */
  tilt?: boolean;
  children: ReactNode;
}

/**
 * Metropolis button — flat, square, 2px border; or a solid accent block when
 * it is the one thing to do. Built on a real <button>, so it is focusable and
 * keyboard-operable for free.
 */
export function Button({
  variant = "outline",
  icon,
  fullWidth = false,
  tilt = true,
  disabled = false,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const t = useTilt<HTMLButtonElement>();
  const cls = [
    "c-btn",
    variant === "accent" && "accent",
    icon && "icon",
    fullWidth && "fw",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      className={cls}
      disabled={disabled}
      onPointerDown={tilt && !disabled ? t.onPointerDown : undefined}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
