// The star mark: four rounded bars crossed at 45 degrees, filled with a white-to-lime sheen. Decorative only.
import { useId } from "react";

export function Star({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className ? `star ${className}` : "star"} viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#e6ff8f" />
          <stop offset="1" stopColor="#a6d31b" />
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
