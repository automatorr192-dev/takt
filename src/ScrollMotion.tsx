import { Fragment, useEffect } from 'react'

export function Words({ text }: { text: string }) {
  return <>{text.split(' ').map((word, index) => <Fragment key={index}>{index > 0 && ' '}<span className="reveal-word">{word}</span></Fragment>)}</>
}

export function useScrollReveals(reduced: boolean) {
  useEffect(() => {
    if (reduced || !('IntersectionObserver' in window) || !Element.prototype.animate) return
    const animations = new Set<Animation>()
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        const words = entry.target.querySelectorAll('.reveal-word')
        const targets = words.length ? Array.from(words) : [entry.target]
        targets.forEach((target, index) => {
          const animation = target.animate([
            { opacity: .25, transform: 'translateY(22px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ], { duration: 720, delay: Math.min(index * 65, 180), easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })
          animations.add(animation)
          animation.onfinish = () => animations.delete(animation)
        })
      }
    }, { threshold: .08, rootMargin: '0px 0px -8% 0px' })
    document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element))
    return () => { observer.disconnect(); animations.forEach(animation => animation.cancel()) }
  }, [reduced])
}
