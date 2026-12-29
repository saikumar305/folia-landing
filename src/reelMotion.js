import { gsap } from 'gsap'

function smooth(p, from, to) {
  const x = gsap.utils.clamp(0, 1, (p - from) / (to - from))
  return x * x * (3 - 2 * x)
}

// Share the transform between pointer gestures and scroll. Read geometry only
// on refresh, never from a moving card or from the scrubbed heading.
export function reelMotion(root, row, onCenter) {
  const gallery = document.getElementById('templates')
  const panorama = gallery.querySelector('.panorama')
  const heading = gallery.querySelector('h2')
  const browse = gallery.querySelector('.browse')
  const nav = root.querySelector('.reelNav')
  const lower = gallery.querySelector('.galleryControls')
  const cards = Array.from(row.children)
  const wrap = gsap.utils.wrap(-cards.length / 2, cards.length / 2)
  const model = { position: 0, progress: 0 }
  let dy = 0,
    scale = 1,
    height = 0,
    start = 0,
    end = 0,
    enabled = false
  function measure() {
    const reel = row.getBoundingClientRect()
    const dest = panorama.getBoundingClientRect()
    const origin = reel.top + reel.height * 0.39
    const width = parseFloat(getComputedStyle(cards[0]).width)
    height = width * 1.25
    dy = dest.top + dest.height / 2 - origin
    scale = dest.width / (3 * width)
    start = Math.max(
      0,
      scrollY + origin - innerHeight * 0.66,
      root.offsetTop + root.offsetHeight - innerHeight + 24,
    )
    end = Math.max(
      start + 1,
      scrollY + gallery.getBoundingClientRect().top - 12,
    )
  }
  let lastProgress
  function draw() {
    const p = model.progress
    // During idle playback only the cover transforms and culling change.
    const idle = p === 0 && lastProgress === 0
    lastProgress = p
    const align = smooth(p, 0.15, 0.91)
    const join = smooth(p, 0.59, 0.96)
    const size = 1 + (scale - 1) * align
    const travel = dy * p
    const landing = Math.round(model.position) + 1
    // Blend straight from the fractional idle or drag position to the
    // landing. An extra catch-up tween would reverse at half-card offsets.
    const locked =
      model.position + (landing - model.position) * smooth(p, 0, 0.46)
    onCenter(Math.round(model.position))
    const slides = Number(row.dataset.slides) || 3
    cards.forEach((card, i) => {
      const k = wrap(i - locked)
      const slot = wrap(i - landing)
      const inside = Math.abs(slot) <= 1
      const x = k * (108 - 8 * join) * size
      const y = k * k * 4.3 * (1 - align)
      const angle = k * 6 * (1 - align)
      const delay = (slot + 1) * 0.035
      const reveal = inside ? smooth(p, 0.34 + delay, 0.62 + delay) : 0
      card.style.transform = `translate(-50%,-50%) translate3d(${x}%,calc(${travel}px + ${y}%),0) rotate(${angle}deg) scale(${size})`
      card.style.visibility =
        Math.abs(k) > 4.4 || p >= 0.99 ? 'hidden' : 'visible'
      if (idle) return
      card.style.opacity = inside
        ? 1 - smooth(p, 0.94, 0.99)
        : 1 - smooth(p, 0.39, 0.72)
      const slice = card.lastElementChild
      slice.style.backgroundSize = slides * 100 + '% auto'
      slice.style.backgroundPosition =
        ((slot + 1) / Math.max(1, slides - 1)) * 100 + '% center'
      slice.style.clipPath = 'inset(' + (100 - reveal * 100) + '% 0 0)'
      card.style.setProperty('--round', 5 * (1 - join) + '%')
    })
    if (!enabled || idle) return
    const navAlpha = 1 - smooth(p, 0.005, 0.14)
    nav.style.transform = 'translateY(' + travel + 'px)'
    nav.style.opacity = navAlpha
    nav.style.visibility = navAlpha === 0 ? 'hidden' : ''
    row.inert = p > 0.14
    row.style.setProperty('--travel', travel + 'px')
    row.style.setProperty('--glow', 1 - smooth(p, 0.45, 0.94))
    const gap = (height * (scale - size)) / 2
    heading.style.transform = 'translateY(' + (travel - dy + gap) + 'px)'
    heading.style.opacity = smooth(p, 0.39, 0.64)
    lower.style.transform =
      'translateY(' + (travel - dy - gap) * (1 - smooth(p, 0.76, 0.98)) + 'px)'
    lower.style.opacity = smooth(p, 0.68, 0.93)
    lower.inert = p < 0.73
    browse.inert = p < 0.9
    panorama.inert = p < 0.9
    browse.style.opacity = smooth(p, 0.88, 0.98)
    browse.style.pointerEvents = p < 0.9 ? 'none' : ''
    panorama.style.opacity = smooth(p, 0.9, 0.94)
    panorama.style.pointerEvents = p < 0.9 ? 'none' : ''
  }
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    lastProgress = undefined
    enabled = true
    const tween = gsap.to(model, {
      progress: 1,
      ease: 'none',
      onUpdate: draw,
      scrollTrigger: {
        trigger: root,
        start: () => {
          measure()
          return start
        },
        end: () => end,
        scrub: 0.15,
        onRefresh: draw,
      },
    })
    return () => {
      tween.kill()
      enabled = false
      model.progress = 0
      row.inert = lower.inert = browse.inert = panorama.inert = false
      row.style.removeProperty('--travel')
      row.style.removeProperty('--glow')
      for (const el of [nav, heading, browse, panorama, lower]) {
        for (const key of [
          'opacity',
          'visibility',
          'transform',
          'pointerEvents',
        ])
          el.style[key] = ''
      }
      draw()
    }
  })
  return { model, draw, dispose: () => media.revert() }
}
