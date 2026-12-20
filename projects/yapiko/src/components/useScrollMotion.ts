import { useEffect, useRef } from 'react'

export function useScrollMotion(pathname: string) {
  const scene = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = scene.current
    if (!root) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const page = document.documentElement
    const hero = root.querySelector<HTMLElement>('.hero-root')
    const bar = root.querySelector<HTMLElement>('.reading-progress span')
    if (!bar) return

    let frame = 0
    let available = 1
    let heroHeight = 1
    let previousProgress = -1

    function paint() {
      frame = 0
      if (!bar) return
      const y = Math.max(0, window.scrollY)
      bar.style.transform = `scaleX(${Math.min(1, y / available)})`
      const progress = motion.matches ? 0 : Math.min(1, y / heroHeight)
      if (progress !== previousProgress) {
        previousProgress = progress
        hero?.style.setProperty('--hero-scroll', String(progress))
      }
    }

    function schedule() {
      if (frame === 0) frame = window.requestAnimationFrame(paint)
    }

    function measure() {
      available = Math.max(1, page.scrollHeight - page.clientHeight)
      heroHeight = Math.max(1, hero?.offsetHeight ?? 1)
      schedule()
    }

    const resize = new ResizeObserver(measure)
    resize.observe(root)
    if (hero) resize.observe(hero)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    motion.addEventListener('change', schedule)
    measure()

    return () => {
      resize.disconnect()
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      motion.removeEventListener('change', schedule)
    }
  }, [pathname])

  return scene
}
