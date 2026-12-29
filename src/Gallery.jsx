import { useLayoutEffect, useState, useRef } from 'react'
import { Modal, Icon, source, slideCount } from './ui'
import designs from './designs.json'

const count = slideCount
const wrap = (i) => (i + designs.length) % designs.length
function Thumb({ design }) {
  return (
    <div className="thumb">
      <img
        alt=""
        loading="lazy"
        src={source(design.id)}
        style={{ width: count(design.id) * 100 + '%' }}
        draggable="false"
      />
    </div>
  )
}
function Library({ close, select }) {
  const [filter, setFilter] = useState('All')
  return (
    <Modal title="Explore templates" close={close}>
      <p style={{ color: '#aaa', fontSize: 14, margin: '0 0 12px' }}>
        19 featured previews here — 50 editable templates across 10 categories in Studio.
      </p>
      <div className="filters">
        {['All', ...new Set(designs.map((d) => d.category))].map((f) => (
          <button
            key={f}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="library">
        {designs.map((d, i) =>
          filter === 'All' || filter === d.category ? (
            <button
              key={d.id}
              onClick={() => {
                select(i)
                close()
              }}
            >
              <Thumb design={d} />
              {d.name}
            </button>
          ) : null,
        )}
      </div>
    </Modal>
  )
}
function Viewer({ design, close }) {
  const [page, set] = useState(0),
    start = useRef()
  const n = count(design.id)
  function step(v) {
    set((i) => (i + v + n) % n)
  }
  return (
    <Modal title={design.name} close={close}>
      <div
        className="viewer"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') step(-1)
          if (e.key === 'ArrowRight') step(1)
        }}
        tabIndex={0}
      >
        <div
          className="slide"
          onPointerDown={(e) => {
            start.current = e.clientX
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerUp={(e) => {
            const dx = e.clientX - start.current
            if (Math.abs(dx) > 24) step(-Math.sign(dx))
          }}
        >
          <img
            draggable="false"
            alt={design.name + ' slide ' + (page + 1)}
            src={source(design.id)}
            style={{
              width: n * 100 + '%',
              transform: 'translateX(' + (-page * 100) / n + '%)',
            }}
          />
        </div>
        <div className="pager">
          <button aria-label="Previous slide" onClick={() => step(-1)}>
            <Icon name="left" />
          </button>
          {page + 1} / {n}
          <button aria-label="Next slide" onClick={() => step(1)}>
            <Icon name="right" />
          </button>
        </div>
      </div>
    </Modal>
  )
}
export default function Gallery({ coverId, onVisible }) {
  const [target, pick] = useState(0),
    [visible, show] = useState(0),
    [modal, setModal] = useState(null),
    [error, setError] = useState(false)
  const stage = useRef(),
    rail = useRef(),
    start = useRef(),
    section = useRef()
  const design = designs[visible]
  function step(delta) {
    pick((i) => wrap(i + delta))
  }
  useLayoutEffect(() => {
    pick(designs.findIndex((d) => d.id === coverId))
  }, [coverId])
  useLayoutEffect(() => {
    const container = stage.current,
      image = new Image()
    let cancelled = false
    setError(false)
    image.alt = designs[target].name
    image.draggable = false
    image.src = source(designs[target].id)
    // Keep the last fully painted panorama underneath until the new one is opaque.
    image
      .decode()
      .then(() => {
        if (cancelled) return
        const previous = container.lastElementChild
        if (previous?.src === image.src) return
        container.append(image)
        show(target)
        onVisible(designs[target].id)
        if (
          !previous ||
          matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
          container.replaceChildren(image)
          return
        }
        const anim = image.animate(
          [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
          { duration: 420, easing: 'cubic-bezier(.22,.7,.18,1)' },
        )
        anim.onfinish = () => {
          while (image.parentNode && image.previousSibling)
            image.previousSibling.remove()
        }
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
    return () => {
      cancelled = true
    }
  }, [target, onVisible])
  useLayoutEffect(() => {
    const el = rail.current,
      button = el.children[target]
    el.scrollTo({
      left: button.offsetLeft - el.clientWidth / 2 + button.offsetWidth / 2,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    })
  }, [target])
  return (
    <section id="templates" ref={section}>
      <div className="bar">
        <h2>
          Seamless <em>stories.</em>
        </h2>
        <button className="browse" onClick={() => setModal('library')}>
          <Icon name="grid" />
          Browse all 19
        </button>
      </div>
      <div className="gallery">
        <button
          className="panorama"
          aria-label={'View slides of ' + design.name}
          ref={stage}
          onPointerDown={(e) => {
            start.current = e.clientX
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onClick={(e) => {
            const dx = e.clientX - start.current
            if (e.detail && Math.abs(dx) > 25) step(-Math.sign(dx))
            else setModal('viewer')
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') step(-1)
            if (e.key === 'ArrowRight') step(1)
          }}
        />
        <div className="galleryControls">
          <div className="bar caption">
            <div aria-live="polite">
              <strong>{design.name}</strong>
              <span>
                {design.category} · {count(design.id)} slides
              </span>
            </div>
            <div className="pager">
              <button
                aria-label="View slide by slide"
                onClick={() => setModal('viewer')}
              >
                <Icon name="zoom" />
              </button>
              <button aria-label="Previous template" onClick={() => step(-1)}>
                <Icon name="left" />
              </button>
              <button aria-label="Next template" onClick={() => step(1)}>
                <Icon name="right" />
              </button>
            </div>
          </div>
          {error && (
            <p role="alert">
              Preview unavailable. Please choose another design.
            </p>
          )}
          <div className="rail" ref={rail}>
            {designs.map((d, i) => (
              <button
                key={d.id}
                onClick={() => pick(i)}
                aria-pressed={i === target}
                aria-label={d.name}
              >
                <Thumb design={d} />
              </button>
            ))}
          </div>
        </div>
      </div>
      {modal === 'library' && (
        <Library select={pick} close={() => setModal(null)} />
      )}
      {modal === 'viewer' && (
        <Viewer design={design} close={() => setModal(null)} />
      )}
    </section>
  )
}
