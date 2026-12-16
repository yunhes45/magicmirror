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

  return (
    <div className="fixed inset-0 z-20 pointer-events-none overflow-hidden">
      {images.map((src, i) => {
        const place = i === current
          ? 'translate-x-0 scale-100 opacity-90'
          : i === current - 1
            ? '-translate-x-[12vw] scale-105 opacity-0'
            : 'translate-x-[12vw] scale-95 opacity-0'

        return (
          <div
            key={src}
            className={`absolute inset-0 flex items-center justify-center transition-all duration-[2000ms] ease-in-out ${place}`}
          >
            <img
              src={src}
              alt=""
              className="block max-w-[85vw] max-h-[65vh] [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent),linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)] [mask-composite:intersect]"
            />
          </div>
        )
      })}
    </div>
  )
}