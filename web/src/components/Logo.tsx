/** HyperX emblem (crossed dumbbells), cut from the gym's Instagram profile picture. Width follows the 520×327 artwork. */
const MARK_RATIO = 520 / 327

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <img
      src="/img/brand/logo-mark.webp"
      alt=""
      aria-hidden="true"
      width={Math.round(size * MARK_RATIO)}
      height={size}
      decoding="async"
      className="shrink-0 select-none"
      draggable={false}
    />
  )
}

/** Full stacked logo (emblem + "HYPERX FITNESS"), for large placements. */
export function LogoFull({ width = 240, className }: { width?: number; className?: string }) {
  return (
    <img
      src="/img/brand/logo-full.webp"
      alt="HyperX Fitness gym logo"
      width={width}
      height={Math.round(width * (624 / 640))}
      decoding="async"
      className={className}
      draggable={false}
    />
  )
}

export function Logo({ sub = true }: { sub?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={36} />
      <span className="leading-none">
        <span className="display block text-[22px] tracking-wide">
          Hyper<span className="text-hyper">X</span>
        </span>
        {sub && <span className="block text-[11px] font-semibold text-smoke tracking-[0.08em] mt-0.5">FITNESS GYM · JAYANAGAR</span>}
      </span>
    </span>
  )
}
