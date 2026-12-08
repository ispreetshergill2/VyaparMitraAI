import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export default function Input({
  label,
  error,
  id,
  name,
  ...props
}: InputProps) {
  // Use the supplied ID, name, or a fallback.
  const inputId = id || name || "form-input";

  return (
    <div className="input-group">
      {label && <label htmlFor={inputId}>{label}</label>}
      <input id={inputId} name={name} className="form-input" {...props} />
      {error && <span className="input-error">{error}</span>}
    </div>
  );
}
