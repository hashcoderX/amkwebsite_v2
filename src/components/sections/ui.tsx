import type { ReactNode } from "react";

/** Small uppercase label above a section heading. */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-accent ${className}`}
    >
      {children}
    </p>
  );
}

/** Section heading in the display serif. */
export function SectionTitle({
  id,
  children,
  className = "",
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      id={id}
      className={`font-display text-[clamp(1.9rem,4vw,3.25rem)] leading-[1.08] tracking-tight ${className}`}
    >
      {children}
    </h2>
  );
}

/** Centred page-width container. */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-6 ${className}`}>{children}</div>;
}
