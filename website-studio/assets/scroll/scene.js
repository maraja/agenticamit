// Website Studio. Optional, for one natural document scroller.
// Measure the unmoving wrapper. paint() changes only descendants. reset() restores CSS defaults.
function bindScrollScene(root, {paint, reset, read, enabled = '(min-width: 0px)'}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const media = matchMedia(enabled)
  let raf = null, active = false, disposed = false
  const clamp = x => Math.max(0, Math.min(1, x))
  const schedule = () => {
    if (active && raf === null) raf = requestAnimationFrame(render)
  }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null
  function render() {
    raf = null
    if (!active) return
    if (!root.isConnected) return destroy()
    try {
      const box = root.getBoundingClientRect()
      const height = window.innerHeight
      const width = document.documentElement.clientWidth
      if (!box.height || !height) return
      // progress spans entrance through exit. For sticky layouts derive progress from the pinned range instead.
      const progress = clamp((height - box.top) / (height + box.height))
      const frame = {box, height, width, progress, clamp}
      paint(frame, read?.(frame))
    } catch (error) {
      destroy()
      throw error
    }
  }
  function stop() {
    if (!active) return
    active = false
    if (raf !== null) cancelAnimationFrame(raf)
    raf = null
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    window.removeEventListener('pageshow', schedule)
    window.removeEventListener('load', schedule)
    observer?.disconnect()
    reset()
  }
  function sync() {
    if (disposed) return
    if (reduce.matches || !media.matches) return stop()
    if (!active) {
      active = true
      window.addEventListener('scroll', schedule, {passive: true})
      window.addEventListener('resize', schedule)
      window.addEventListener('pageshow', schedule)
      window.addEventListener('load', schedule)
      observer?.observe(root)
      if (document.body !== root) observer?.observe(document.body)
      document.fonts?.ready.then(schedule)
    }
    schedule()
  }
  function destroy() {
    disposed = true
    reduce.removeEventListener('change', sync)
    media.removeEventListener('change', sync)
    stop()
  }
  reduce.addEventListener('change', sync)
  media.addEventListener('change', sync)
  sync()
  return {refresh:schedule, destroy}
}
