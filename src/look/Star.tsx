// The star mark: four rounded bars crossed at 45 degrees, filled with a lavender sheen. Decorative only.
import { useId } from "react";

export function Star({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className ? `star ${className}` : "star"} viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6efff" />
          <stop offset="0.55" stopColor="#c7a5fb" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <g fill={`url(#g${id})`}>
        {[0, 45, 90, 135].map((a) => (
          <rect key={a} x="-11" y="-48" width="22" height="96" rx="11" transform={`rotate(${a})`} />
        ))}
      </g>
    </svg>
  );
}
