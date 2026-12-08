import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  children: ReactNode;
}

export default function Card({
  title,
  children,
  className = "",
  ...props
}: CardProps) {
  return (
    <section className={`card ${className}`} {...props}>
      {title && <h2 className="card-title">{title}</h2>}
      {children}
    </section>
  );
}
