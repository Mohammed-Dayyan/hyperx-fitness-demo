import { GYM } from '../lib/gym'

export interface PosterData {
  title: string
  line: string
  prices: { label: string; price: number }[]
  ends: string
  slotsLeft: number
}

let photo: HTMLImageElement | null = null
function loadPhoto(): Promise<HTMLImageElement> {
  if (photo?.complete) return Promise.resolve(photo)
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => { photo = img; res(img) }
    img.onerror = rej
    img.src = '/img/floor-spot.jpg'
  })
}

const C = { iron: '#0A0B0D', chalk: '#F2F1EC', hyper: '#2E9BFF', blaze: '#F0283C', smoke: '#A6AAB2' }
const COND = '"Barlow Condensed", "Arial Narrow", sans-serif'

function fitText(ctx: CanvasRenderingContext2D, text: string, maxW: number, start: number, weight = '800 italic') {
  let size = start
  do {
    ctx.font = `${weight} ${size}px ${COND}`
    if (ctx.measureText(text).width <= maxW) break
    size -= 4
  } while (size > 30)
  return size
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w } else cur = t
  }
  if (cur) lines.push(cur)
  return lines
}

function slantRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, skew = 22) {
  ctx.beginPath()
  ctx.moveTo(x + skew, y)
  ctx.lineTo(x + w, y)
  ctx.lineTo(x + w - skew, y + h)
  ctx.lineTo(x, y + h)
  ctx.closePath()
}

function logo(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.lineCap = 'round'
  ctx.strokeStyle = C.hyper
  ctx.lineWidth = s * 0.1
  ctx.beginPath(); ctx.moveTo(-s * 0.25, -s * 0.25); ctx.lineTo(s * 0.25, s * 0.25); ctx.moveTo(s * 0.25, -s * 0.25); ctx.lineTo(-s * 0.25, s * 0.25); ctx.stroke()
  ctx.fillStyle = C.chalk
  for (const [x, y, r] of [[-0.33, -0.33, -45], [0.33, 0.33, -45], [0.33, -0.33, 45], [-0.33, 0.33, 45]] as const) {
    ctx.save(); ctx.translate(x * s, y * s); ctx.rotate((r * Math.PI) / 180); ctx.fillRect(-s * 0.07, -s * 0.12, s * 0.14, s * 0.24); ctx.restore()
  }
  ctx.restore()
}

/** Draws a 1080×1350 Instagram portrait poster in the HyperX poster style. */
export async function drawPoster(canvas: HTMLCanvasElement, d: PosterData) {
  const W = 1080, H = 1350
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  await Promise.all([
    document.fonts.load(`800 italic 100px "Barlow Condensed"`),
    document.fonts.load(`700 100px "Barlow Condensed"`),
    document.fonts.load(`600 40px "Barlow"`),
  ]).catch(() => undefined)

  ctx.fillStyle = C.iron
  ctx.fillRect(0, 0, W, H)

  // photo, duotone blue
  try {
    const img = await loadPhoto()
    const h = 760
    const scale = Math.max(W / img.width, h / img.height)
    ctx.save()
    ctx.filter = 'grayscale(1) contrast(1.1) brightness(0.75)'
    ctx.drawImage(img, (W - img.width * scale) / 2, 0, img.width * scale, img.height * scale)
    ctx.restore()
    ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#0F4C8A'; ctx.fillRect(0, 0, W, h); ctx.restore()
    const g = ctx.createLinearGradient(0, 200, 0, h)
    g.addColorStop(0, 'rgba(10,11,13,0.1)'); g.addColorStop(1, C.iron)
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, h)
  } catch { /* no photo: plain background */ }

  // header
  logo(ctx, 110, 110, 110)
  ctx.fillStyle = C.chalk
  ctx.font = `800 italic 64px ${COND}`
  ctx.fillText('HYPER', 180, 128)
  const hw = ctx.measureText('HYPER').width
  ctx.fillStyle = C.hyper
  ctx.fillText('X', 180 + hw, 128)
  ctx.fillStyle = C.smoke
  ctx.font = `600 22px Barlow, sans-serif`
  ctx.fillText('FITNESS GYM · JAYANAGAR', 184, 160)

  // title
  const title = d.title.toUpperCase()
  ctx.fillStyle = C.chalk
  const size = fitText(ctx, title, W - 140, 150)
  ctx.font = `800 italic ${size}px ${COND}`
  const tl = wrap(ctx, title, W - 140).slice(0, 2)
  let y = 560 - (tl.length - 1) * size * 0.9
  for (const l of tl) { ctx.fillText(l, 70, y); y += size * 0.9 }

  ctx.font = `500 36px Barlow, sans-serif`
  ctx.fillStyle = C.chalk
  ctx.fillText(d.line, 72, y + 4)

  // price blocks
  const n = Math.max(1, Math.min(2, d.prices.length))
  const bw = (W - 140 - (n - 1) * 24) / n
  d.prices.slice(0, 2).forEach((p, i) => {
    const x = 70 + i * (bw + 24)
    const by = 800
    slantRect(ctx, x, by, bw, 230, 26)
    ctx.fillStyle = i === 0 ? C.blaze : C.chalk
    ctx.fill()
    ctx.fillStyle = i === 0 ? '#fff' : C.iron
    ctx.font = `700 40px ${COND}`
    ctx.fillText(p.label.toUpperCase(), x + 50, by + 62)
    const pt = `₹${p.price.toLocaleString('en-IN')}`
    const ps = fitText(ctx, pt, bw - 90, 132, '700')
    ctx.font = `700 ${ps}px ${COND}`
    ctx.fillText(pt, x + 40, by + 190)
  })

  // facilities
  ctx.font = `600 30px Barlow, sans-serif`
  const fac = ['Certified trainers', 'Diet plan', 'Steam & shower', 'BMI check']
  let fx = 72
  for (const f of fac) {
    ctx.fillStyle = C.hyper
    ctx.fillRect(fx, 1084, 12, 12)
    ctx.fillStyle = C.chalk
    ctx.fillText(f, fx + 24, 1100)
    fx += ctx.measureText(f).width + 64
  }

  // bottom slanted bar
  slantRect(ctx, -30, 1160, W + 60, 120, 40)
  ctx.fillStyle = C.blaze
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.font = `800 italic 58px ${COND}`
  ctx.fillText(`ONLY ${d.slotsLeft} SLOTS · ENDS ${d.ends.toUpperCase()}`, 72, 1236)
  ctx.font = `700 40px ${COND}`
  ctx.fillStyle = C.chalk
  ctx.fillText(`📞 ${GYM.phone}`, 72, 1322)
  ctx.textAlign = 'right'
  ctx.fillStyle = C.smoke
  ctx.font = `600 26px Barlow, sans-serif`
  ctx.fillText(`@${GYM.instagram}`, W - 60, 1318)
  ctx.textAlign = 'left'
}
