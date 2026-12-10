import { useState } from "react";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
// Requires the Metropolis stylesheet to be loaded once in your app:
//   <link href="https://cdn.jsdelivr.net/gh/rohanpaldesign/metropolis@main/dist/metropolis.min.css" rel="stylesheet">
// or, with the npm package: import "metropolis-css/metropolis.css";

export interface TextFieldProps
  extends InputHTMLAttributes<HTMLInputElement> {
  /** Small muted label shown above the field. */
  label: string;
}

/**
 * A single-line text field with its label stacked above. Square, 2px border, no
 * rounding or shadow; on focus the border turns the accent. Set `type` to call
 * up the right mobile keyboard (email, tel, number, …).
 *
 *   <TextField label="email" type="email" placeholder="you@example.com" />
 */
export function TextField({ label, className = "", ...rest }: TextFieldProps) {
  return (
    <label className="c-field">
      <span className="c-flabel">{label}</span>
      <input className={`c-input ${className}`.trim()} {...rest} />
    </label>
  );
}

export interface TextAreaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
}

/** The multi-line variant. */
export function TextArea({ label, className = "", rows = 3, ...rest }: TextAreaProps) {
  return (
    <label className="c-field">
      <span className="c-flabel">{label}</span>
      <textarea className={`c-textarea ${className}`.trim()} rows={rows} {...rest} />
    </label>
  );
}

export interface PasswordFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

/** A password field with a plain "show / hide" reveal toggle. */
export function PasswordField({
  label,
  "aria-label": ariaLabel,
  ...rest
}: PasswordFieldProps) {
  const [shown, setShown] = useState(false);
  const field = (
    <div className="c-pass">
      <input
        className="c-input"
        type={shown ? "text" : "password"}
        aria-label={ariaLabel ?? (label ? undefined : "Password")}
        {...rest}
      />
      <button
        className="reveal"
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-label={shown ? "Hide password" : "Show password"}
      >
        {shown ? "hide" : "show"}
      </button>
    </div>
  );
  return label ? (
    <label className="c-field">
      <span className="c-flabel">{label}</span>
      {field}
    </label>
  ) : (
    field
  );
}
