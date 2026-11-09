import { CanvasTexture, ExtrudeGeometry, LatheGeometry, Path, Shape, SRGBColorSpace, Vector2 } from 'three'

export function ringGeometry(inner: number, outer: number, depth: number) {
  const bevel = Math.min(depth * .22, .035)
  return new LatheGeometry([
    new Vector2(inner + bevel, -depth / 2),
    new Vector2(outer - bevel, -depth / 2),
    new Vector2(outer, -depth / 2 + bevel),
    new Vector2(outer, depth / 2 - bevel),
    new Vector2(outer - bevel, depth / 2),
    new Vector2(inner + bevel, depth / 2),
    new Vector2(inner, depth / 2 - bevel),
    new Vector2(inner, -depth / 2 + bevel),
    new Vector2(inner + bevel, -depth / 2),
  ], 96).rotateX(Math.PI / 2)
}

export function gearGeometry(radius: number, teeth: number, depth = .065) {
  const shape = new Shape()
  for (let i = 0; i <= teeth * 4; i++) {
    const angle = i / (teeth * 4) * Math.PI * 2
    const r = radius * (i % 4 === 1 || i % 4 === 2 ? 1 : .87)
    if (i === 0) shape.moveTo(Math.cos(angle) * r, Math.sin(angle) * r)
    else shape.lineTo(Math.cos(angle) * r, Math.sin(angle) * r)
  }
  const hole = new Path()
  hole.absarc(0, 0, radius * .15, 0, Math.PI * 2, true)
  shape.holes.push(hole)
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2
    const window = new Path()
    window.absarc(Math.cos(a) * radius * .53, Math.sin(a) * radius * .53, radius * .2, 0, Math.PI * 2, true)
    shape.holes.push(window)
  }
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 1, steps: 1, bevelSize: .007, bevelThickness: .007, curveSegments: 12 }).translate(0, 0, -depth / 2)
}

export function handGeometry(length: number, width: number) {
  const shape = new Shape()
  shape.moveTo(-width * .42, -.16)
  shape.lineTo(-width / 2, length * .65)
  shape.lineTo(0, length)
  shape.lineTo(width / 2, length * .65)
  shape.lineTo(width * .42, -.16)
  shape.closePath()
  return new ExtrudeGeometry(shape, { depth: .025, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: .012, bevelThickness: .008 })
}

export function dialTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 1024, 1024)
  ctx.translate(512, 512)
  ctx.strokeStyle = 'rgba(215,231,232,0.7)'
  for (let i = 0; i < 60; i++) {
    const angle = i / 60 * Math.PI * 2
    const outer = 452
    const inner = i % 5 === 0 ? 429 : 440
    ctx.lineWidth = i % 5 === 0 ? 3 : 1.5
    ctx.beginPath()
    ctx.moveTo(Math.sin(angle) * inner, -Math.cos(angle) * inner)
    ctx.lineTo(Math.sin(angle) * outer, -Math.cos(angle) * outer)
    ctx.stroke()
  }
  ctx.textAlign = 'center'
  ctx.fillStyle = '#e6e9e0'
  ctx.font = '600 64px Manrope, sans-serif'
  ctx.fillText('T A K T', 0, -170)
  ctx.font = '16px Manrope, sans-serif'
  ctx.fillText('D E S I G N   S T U D I O', 0, -136)
  ctx.font = 'italic 27px Cormorant Garamond, serif'
  ctx.fillText('Automatique', 0, 193)
  ctx.font = '13px Manrope, sans-serif'
  ctx.fillText('M E C H A N I C A L', 0, 226)
  ctx.font = '11px Manrope, sans-serif'
  ctx.fillText('F O R M   0 1', 0, 411)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
