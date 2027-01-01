const COLORS = ['#ff9838', '#6ea1ff', '#2fd6a3', '#ff90c2', '#ffd02e', '#17131f']
const LIFETIME = 1700

/** Throws paper confetti up from a height on the screen, on a canvas that removes itself. */
export function throwConfetti(amount: number, originY: number): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return
  const { innerWidth: width, innerHeight: height } = window
  const ratio = Math.min(window.devicePixelRatio, 2)
  canvas.width = width * ratio
  canvas.height = height * ratio
  canvas.style.cssText = 'position:fixed;z-index:60;inset:0;width:100%;height:100%;pointer-events:none'
  context.scale(ratio, ratio)
  document.body.append(canvas)

  const pieces = Array.from({ length: amount }, (_, i) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2
    const speed = 9 + Math.random() * 13
    return {
      x: width / 2 + (Math.random() - 0.5) * 160,
      y: originY,
      speedX: Math.cos(angle) * speed * 1.3,
      speedY: Math.sin(angle) * speed,
      size: 7 + Math.random() * 9,
      turn: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.35,
      round: i % 3 === 0,
      color: COLORS[i % COLORS.length] ?? '',
    }
  })

  const start = performance.now()
  let last = start

  function draw(now: number) {
    const age = now - start
    if (!context || age > LIFETIME) {
      canvas.remove()
      return
    }
    // In units of one 60 Hz frame, so the speed is the same on every screen.
    const step = Math.min((now - last) / 16.7, 3)
    last = now
    context.clearRect(0, 0, width, height)
    context.globalAlpha = Math.min(1, (LIFETIME - age) / 500)
    for (const piece of pieces) {
      piece.speedY += 0.5 * step
      piece.speedX *= 0.985 ** step
      piece.x += piece.speedX * step
      piece.y += piece.speedY * step
      piece.turn += piece.spin * step
      context.save()
      context.translate(piece.x, piece.y)
      context.rotate(piece.turn)
      context.fillStyle = piece.color
      context.beginPath()
      if (piece.round) context.arc(0, 0, piece.size / 2, 0, Math.PI * 2)
      else context.rect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2)
      context.fill()
      context.restore()
    }
    requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
}
