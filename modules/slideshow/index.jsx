import { useEffect, useState } from 'react'
import config from './config'

const files = import.meta.glob('./images/*.{jpg,jpeg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
})
const images = Object.keys(files).sort().map(key => files[key])

export default function Slideshow() {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000)
    return () => clearInterval(id)
  }, [])

  const { intervalSec, slideSec } = config
  const current = Math.floor((tick % intervalSec) / slideSec)
  const showing = current < images.length

  return (
    <div className="fixed inset-0 z-20 pointer-events-none overflow-hidden">
      <div
        className={`absolute inset-0 bg-black/60 transition-opacity duration-[1500ms] ${showing ? 'opacity-100' : 'opacity-0'}`}
      />
      {images.map((src, i) => {
        const active = i === current
        const place = active
          ? 'translate-x-0 opacity-95'
          : i === current - 1
            ? '-translate-x-[8vw] opacity-0'
            : 'translate-x-[8vw] opacity-0'

        return (
          <div
            key={src}
            className={`absolute inset-0 flex items-center justify-center transition-[transform,opacity] duration-[1000ms] ease-in-out will-change-[transform,opacity] ${place}`}
          >
            <img
              src={src}
              alt=""
              className="block max-w-[80vw] max-h-[60vh] [mask-image:radial-gradient(ellipse_closest-side,black_85%,transparent)]"
            />
          </div>
        )
      })}
    </div>
  )
}