/** Recreation of the HyperX crossed-dumbbell mark. Swap for the real logo file when the owner sends it. */
export function LogoMark({ size = 36, glow = false }: { size?: number; glow?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" style={glow ? { filter: 'drop-shadow(0 0 10px rgba(46,155,255,.55))' } : undefined}>
      <g stroke="#2E9BFF" strokeWidth="6.5" strokeLinecap="round">
        <path d="M16 16 48 48" />
        <path d="M48 16 16 48" />
      </g>
      <g fill="#F2F1EC">
        <rect x="6" y="9" width="9" height="15" rx="2" transform="rotate(-45 10.5 16.5)" />
        <rect x="49" y="40" width="9" height="15" rx="2" transform="rotate(-45 53.5 47.5)" />
        <rect x="49" y="9" width="9" height="15" rx="2" transform="rotate(45 53.5 16.5)" />
        <rect x="6" y="40" width="9" height="15" rx="2" transform="rotate(45 10.5 47.5)" />
      </g>
      <circle cx="32" cy="32" r="6" fill="#0A0B0D" stroke="#F2F1EC" strokeWidth="2.5" />
    </svg>
  )
}

export function Logo({ sub = true }: { sub?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className="leading-none">
        <span className="display block text-[22px] tracking-wide">
          Hyper<span className="text-hyper">X</span>
        </span>
        {sub && <span className="block text-[11px] font-semibold text-smoke tracking-[0.08em] mt-0.5">FITNESS GYM · JAYANAGAR</span>}
      </span>
    </span>
  )
}
