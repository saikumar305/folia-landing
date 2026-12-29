import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import {
  DirectionalLight,
  ExtrudeGeometry,
  HemisphereLight,
  Mesh,
  MeshPhysicalMaterial,
  OrthographicCamera,
  PMREMGenerator,
  Scene,
  Shape,
  TorusGeometry,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

function sparkle() {
  const shape = new Shape()
  shape.moveTo(0, 38)
  shape.quadraticCurveTo(4, 5, 32, 0)
  shape.quadraticCurveTo(4, -5, 0, -38)
  shape.quadraticCurveTo(-4, -5, -32, 0)
  shape.quadraticCurveTo(-4, 5, 0, 38)
  return new ExtrudeGeometry(shape, {
    depth: 8,
    bevelSegments: 6,
    bevelThickness: 5,
    bevelSize: 3.5,
  }).center()
}

function heart() {
  const s = new Shape()
  s.moveTo(0, -24)
  s.bezierCurveTo(-24, -10, -32, 16, -15, 26)
  s.bezierCurveTo(-4, 32, 0, 20, 0, 14)
  s.bezierCurveTo(0, 20, 4, 32, 15, 26)
  s.bezierCurveTo(32, 16, 24, -10, 0, -24)
  return new ExtrudeGeometry(s, {
    depth: 7,
    bevelSegments: 5,
    bevelThickness: 4,
    bevelSize: 3,
  }).center()
}

export default function SceneCanvas({ visible = true }) {
  const ref = useRef(null)
  const visibleRef = useRef(visible)
  visibleRef.current = visible

  useEffect(() => {
    const canvas = ref.current
    const context =
      canvas.getContext('webgl2', { alpha: true, antialias: true }) ||
      canvas.getContext('webgl', { alpha: true, antialias: true })
    if (!context) {
      canvas.classList.add('flat')
      const place = (e) => {
        if (!visibleRef.current || e.target.closest('button')) return
        const rect = canvas.getBoundingClientRect()
        canvas.style.backgroundPosition =
          e.clientX -
          rect.left -
          40 +
          'px ' +
          (e.clientY - rect.top - 40) +
          'px'
      }
      const container = canvas.parentElement
      container.addEventListener('click', place)
      return () => container.removeEventListener('click', place)
    }

    const renderer = new WebGLRenderer({ canvas, context, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    const scene = new Scene()

    // Image-based reflections so glossy vinyl stickers catch crisp highlights.
    const pmrem = new PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envTarget = pmrem.fromScene(roomEnv, 0.04)
    scene.environment = envTarget.texture
    roomEnv.dispose()
    pmrem.dispose()

    const camera = new OrthographicCamera(-1, 1, 220, -220, 1, 1000)
    camera.position.z = 500
    const key = new DirectionalLight(0xfff9ed, 2.1)
    key.position.set(-3, 6, 5)
    const rim = new DirectionalLight(0xffb49a, 1.4)
    rim.position.set(5, -4, 2)
    scene.add(key, rim, new HemisphereLight(0xffffff, 0xffe0d6, 1.15))

    function add(geometry, color, roll) {
      const mesh = new Mesh(
        geometry,
        new MeshPhysicalMaterial({
          color,
          roughness: 0.2,
          metalness: 0.14,
          clearcoat: 1,
          clearcoatRoughness: 0.12,
        }),
      )
      mesh.rotation.z = roll
      scene.add(mesh)
      return mesh
    }
    const star = add(sparkle(), 0xff542e, -0.3)
    const ring = add(new TorusGeometry(33, 10, 28, 72), 0x9880ff, 0.55)
    const badge = add(heart(), 0xff4872, 0.22)
    const items = [star, ring, badge]

    star.rotation.y = 0.35
    ring.rotation.y = -0.85
    ring.rotation.x = 0.5
    badge.rotation.y = 0.45
    badge.rotation.x = -0.15

    const draw = () => renderer.render(scene, camera)
    function layout() {
      const width = canvas.clientWidth
      if (!width) return
      const height = canvas.clientHeight
      renderer.setSize(width, height, false)
      camera.top = height / 2
      camera.bottom = -height / 2
      camera.left = -width / 2
      camera.right = width / 2
      camera.updateProjectionMatrix()
      const gap = Math.min(width * 0.27, 425)
      star.scale.setScalar(1.15)
      ring.scale.setScalar(1.06)
      badge.scale.setScalar(0.95)
      star.position.set(-gap * 1.12, 48, 0)
      ring.position.set(gap, -85, 0)
      badge.position.set(-gap * 0.65, -108, 12)
      draw()
    }
    const cursor = { x: 0, y: 0 }
    function move(event) {
      if (
        !visibleRef.current ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return
      gsap.to(cursor, {
        x: event.clientX / innerWidth - 0.5,
        y: event.clientY / innerHeight - 0.5,
        duration: 0.75,
        overwrite: true,
        ease: 'power3.out',
        onUpdate() {
          star.rotation.y = 0.35 + cursor.x
          star.rotation.x = cursor.y
          ring.rotation.y = -0.85 + cursor.x * 0.7
          ring.rotation.x = 0.5 + cursor.y
          badge.rotation.y = 0.45 - cursor.x * 0.85
          badge.rotation.x = -0.15 + cursor.y * 0.8
          draw()
        },
      })
    }
    function onLost(e) {
      e.preventDefault()
      canvas.classList.add('flat')
    }
    layout()
    const observer = new ResizeObserver(layout)
    observer.observe(canvas)
    const host = canvas.parentElement
    let turn = 0
    function place(e) {
      if (!visibleRef.current || e.target.closest('button')) return
      const target = items[turn % items.length]
      turn++
      const rect = canvas.getBoundingClientRect()
      const x =
        gsap.utils.clamp(48, rect.width - 48, e.clientX - rect.left) -
        rect.width / 2
      const y =
        rect.height / 2 -
        gsap.utils.clamp(48, rect.height - 48, e.clientY - rect.top)
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      gsap.to(target.position, {
        x,
        y,
        duration: reduced ? 0 : 0.44,
        ease: 'back.out(1.4)',
        overwrite: true,
        onUpdate: draw,
      })
    }
    canvas.addEventListener('webglcontextlost', onLost)
    host.addEventListener('click', place)
    host.addEventListener('pointermove', move)
    return () => {
      canvas.removeEventListener('webglcontextlost', onLost)
      host.removeEventListener('pointermove', move)
      observer.disconnect()
      host.removeEventListener('click', place)
      gsap.killTweensOf([cursor, ...items.map((m) => m.position)])
      for (const mesh of items) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      envTarget.dispose()
      renderer.forceContextLoss()
      renderer.dispose()
    }
  }, [])
  return (
    <canvas
      ref={ref}
      className="ornaments"
      aria-hidden="true"
      style={{
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.28s var(--ease)',
      }}
    />
  )
}
