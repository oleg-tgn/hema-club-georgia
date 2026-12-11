// Book-style tailpiece closing a text: two crossed swords between hairlines.

const BLADE = "M0 -0.8 L22.4 -0.8 L25 0 L22.4 0.8 L0 0.8Z";
const GUARD =
  "M-0.7 0.9 L-0.7 -0.9 L0.6 -4.8 L2.2 -4.3 L0.7 -0.9 L0.7 0.9 L2.2 4.3 L0.6 4.8Z";
const GRIP = "M-0.7 -0.9 L-5 -0.55 L-5 0.55 L-0.7 0.9Z";

function Sword({ front }: { front?: boolean }) {
  return (
    <g transform="translate(9.3 22.7) rotate(-45)" fill="currentColor">
      <path
        d={BLADE}
        stroke={front ? "var(--color-paper-100)" : undefined}
        strokeWidth={front ? 2 : undefined}
        vectorEffect={front ? "non-scaling-stroke" : undefined}
        paintOrder="stroke"
      />
      <path d={GUARD} />
      <path d={GRIP} />
      <circle cx="-6.1" cy="0" r="1.3" />
    </g>
  );
}

export default function Tailpiece() {
  return (
    <div
      aria-hidden
      className="text-gold-200 flex items-center justify-center gap-3 md:gap-4"
    >
      <span className="border-gold-200/60 w-10 border-t md:w-16" />
      <svg viewBox="0 0 32 32" className="h-6 w-auto md:h-8">
        <Sword />
        <g transform="matrix(-1 0 0 1 32 0)">
          <Sword front />
        </g>
      </svg>
      <span className="border-gold-200/60 w-10 border-t md:w-16" />
    </div>
  );
}
