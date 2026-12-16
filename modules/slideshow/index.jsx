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
        className={`absolute inset-0 bg-black/90 transition-opacity duration-[1500ms] ${showing ? 'opacity-100' : 'opacity-0'}`}
      />
      {images.map((src, i) => {
        const place = i === current
          ? 'translate-x-0 scale-100 opacity-95'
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
              className="block max-w-[100vw] max-h-[90vh] [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent),linear-gradient(to_bottom,transparent,black_5%,black_95%,transparent)] [mask-composite:intersect]"
            />
          </div>
        )
      })}
    </div>
  )
}