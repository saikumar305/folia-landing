import { editorUrl } from './editor-url'
import { useEffect, useRef } from 'react'
export const source = (id) => './designs/' + id + '.webp'
export const slideCount = (id) => ({ 12: 4, 18: 4, 19: 5 })[id] || 3
const paths = {
  right: 'M4 12h16m-7-7 7 7-7 7',
  left: 'M20 12H4m7 7-7-7 7-7',
  up: 'M5 19 19 5M6 5h13v13',
  close: 'M5 5l14 14M19 5 5 19',
  menu: 'M3 8h18M3 16h18',
  play: 'M6 3v18l14-9Z',
  pause: 'M8 4v16M16 4v16',
  grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  zoom: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
}
export function Icon({ name }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={paths[name]}
        stroke="currentColor"
        fill={name === 'play' ? 'currentColor' : 'none'}
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}
export function Studio({ children }) {
  return (
    <a className="pill" href={editorUrl}>
      {children}
      <Icon name="up" />
    </a>
  )
}
export function Modal({ title, children, close }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label={title}
      onPointerDown={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog">
        <div className="bar">
          <strong>{title}</strong>
          <button aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
