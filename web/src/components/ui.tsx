import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
export { cx }

type BtnVariant = 'primary' | 'brand' | 'ghost' | 'quiet' | 'danger'
const variants: Record<BtnVariant, string> = {
  // blaze = the ONE main action on a screen
  primary: 'bg-blaze text-white hover:bg-[#ff3b4e] active:bg-blaze-deep',
  brand: 'bg-hyper text-iron hover:bg-[#55afff] active:bg-[#1c7fd9]',
  ghost: 'border border-line text-chalk hover:border-smoke hover:bg-rack',
  quiet: 'text-smoke hover:text-chalk hover:bg-rack',
  danger: 'border border-blaze/50 text-blaze hover:bg-blaze/10',
}

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: 'sm' | 'md' | 'lg' }>(
  function Button({ variant = 'ghost', size = 'md', className, ...p }, ref) {
    return (
      <button
        ref={ref}
        {...p}
        className={cx(
          'inline-flex items-center justify-center gap-2 rounded font-semibold transition-[background,border,color,transform] duration-150 ease-[var(--ease-snap)] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none select-none',
          size === 'sm' && 'h-9 px-3 text-sm',
          size === 'md' && 'h-11 px-4 text-[15px]',
          size === 'lg' && 'h-13 px-6 text-base',
          variants[variant],
          className,
        )}
      />
    )
  },
)

type Tone = 'go' | 'warn' | 'blaze' | 'hyper' | 'smoke'
const tones: Record<Tone, string> = {
  go: 'text-go bg-go/10 border-go/25',
  warn: 'text-warn bg-warn/10 border-warn/25',
  blaze: 'text-blaze bg-blaze/10 border-blaze/30',
  hyper: 'text-hyper bg-hyper/10 border-hyper/25',
  smoke: 'text-smoke bg-rack border-line',
}
export function Tag({ tone = 'smoke', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cx('inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap', tones[tone], className)}>{children}</span>
}

export function Dot({ tone }: { tone: Tone }) {
  const c = { go: 'bg-go', warn: 'bg-warn', blaze: 'bg-blaze', hyper: 'bg-hyper', smoke: 'bg-smoke' }[tone]
  return <span className={cx('inline-block size-2 rounded-full shrink-0', c)} />
}

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor: string }) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className="block text-sm font-semibold mb-1.5">{label}</span>
      {children}
      {hint && <span className="block text-xs text-smoke mt-1">{hint}</span>}
    </label>
  )
}

const inputCls = 'w-full h-11 rounded bg-rack border border-line px-3 text-chalk placeholder:text-smoke/70 hover:border-smoke/50 focus:border-hyper focus:outline-none transition-colors duration-150'
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...p }, ref) {
  return <input ref={ref} {...p} className={cx(inputCls, className)} />
})
export function Select({ className, ...p }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...p} className={cx(inputCls, 'appearance-none bg-[length:16px] bg-no-repeat bg-[right_12px_center] pr-9', className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23A6AAB2' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} />
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded border border-line bg-plate p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cx('h-9 px-3 rounded-[3px] text-sm font-semibold transition-colors duration-150', value === o.value ? 'bg-chalk text-iron' : 'text-smoke hover:text-chalk')}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={onChange} className={cx('relative h-6 w-11 rounded-full transition-colors duration-150 shrink-0', on ? 'bg-go' : 'bg-line')}>
      <span className={cx('absolute left-0 top-0.5 size-5 rounded-full bg-chalk transition-transform duration-150 ease-[var(--ease-snap)]', on ? 'translate-x-[22px]' : 'translate-x-[2px]')} />
    </button>
  )
}

export function Panel({ children, className, title, action, sub }: { children: ReactNode; className?: string; title?: ReactNode; action?: ReactNode; sub?: ReactNode }) {
  return (
    <section className={cx('rounded-[10px] bg-plate border border-line', className)}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 px-4 pt-4 pb-2 sm:px-5">
          <div>
            {title && <h2 className="font-semibold text-[17px] leading-tight">{title}</h2>}
            {sub && <p className="text-sm text-smoke mt-0.5">{sub}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

export function Avatar({ name, size = 36, tone = 'smoke' }: { name: string; size?: number; tone?: 'smoke' | 'hyper' }) {
  const ini = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('')
  return (
    <span className={cx('inline-grid place-items-center rounded-full font-semibold shrink-0', tone === 'hyper' ? 'bg-hyper/15 text-hyper' : 'bg-rack text-smoke')} style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {ini}
    </span>
  )
}

export function DemoNote({ children = 'Demo data', className }: { children?: ReactNode; className?: string }) {
  return <span className={cx('text-xs text-smoke', className)}>{children}</span>
}

export function Empty({ title, body }: { title: string; body?: string }) {
  return (
    <div className="px-5 py-10 text-center">
      <p className="font-semibold">{title}</p>
      {body && <p className="text-sm text-smoke mt-1">{body}</p>}
    </div>
  )
}
