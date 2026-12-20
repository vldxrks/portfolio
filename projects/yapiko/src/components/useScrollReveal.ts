import { useEffect } from 'react'

export function useScrollReveal(pathname: string) {
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches || !('IntersectionObserver' in window)) return
    const elements = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        target.classList.remove('reveal-pending')
        observer.unobserve(target)
      }
    }, { threshold: 0.1, rootMargin: '0px 0px 72px' })
    for (const element of elements) {
      if (element.getBoundingClientRect().top < window.innerHeight) continue
      element.classList.add('reveal-pending')
      observer.observe(element)
    }
    function cleanup() {
      observer.disconnect()
      for (const element of elements) element.classList.remove('reveal-pending')
    }
    motion.addEventListener('change', cleanup)
    return () => {
      cleanup()
      motion.removeEventListener('change', cleanup)
    }
  }, [pathname])
}
