// depth: 0은 멀리, 1은 가까이
const PARTICLES = Array.from({ length: 30 }, () => ({
  left: Math.random() * 100,
  depth: Math.random(),
  delay: -Math.random() * 30,
}))

const RIPPLES = Array.from({ length: 8 }, () => ({
  left: 25 + Math.random() * 45,
  bottom: 8 + Math.random() * 15,
  time: 2.5 + Math.random() * 2,
  delay: -Math.random() * 4,
}))

const KEYFRAMES = `
@keyframes snow {
  0% { transform: translate3d(0, -5vh, 0) rotate(0); opacity: 0 }
  25% { transform: translate3d(2rem, 23vh, 0) rotate(90deg); opacity: 1 }
  50% { transform: translate3d(-1rem, 50vh, 0) rotate(180deg) }
  75% { transform: translate3d(2rem, 78vh, 0) rotate(270deg); opacity: 1 }
  100% { transform: translate3d(0, 105vh, 0) rotate(360deg); opacity: 0 }
}
@keyframes rain {
  0% { transform: translate3d(0, -15vh, 0) rotate(7deg); opacity: 0 }
  20%, 80% { opacity: 1 }
  100% { transform: translate3d(-14vh, 105vh, 0) rotate(7deg); opacity: 0 }
}
@keyframes ripple {
  from { transform: scale(0); opacity: 0.7 }
  to { transform: scale(1); opacity: 0 }
}
`

function Effect({ code }) {
  const snow = (code >= 71 && code <= 77) || code === 85 || code === 86
  const rain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95
  if (!snow && !rain) return null

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <style>{KEYFRAMES}</style>
      {PARTICLES.map((p, i) => {
        const crystal = snow && i % 5 < 2
        const alpha = 0.3 + p.depth * 0.5
        const size = `${0.4 + p.depth * 0.7}rem`

        // 눈 결정, 눈송이, 빗줄기의 모양
        let shape
        if (crystal) {
          shape = {
            color: `rgba(215, 235, 255, ${alpha})`,
            fontSize: `${0.7 + p.depth * 0.7}rem`,
            textShadow: '0 0 0.25rem #bfe3ff',
          }
        } else if (snow) {
          shape = {
            width: size,
            height: size,
            background: `radial-gradient(circle, rgba(255,255,255,${alpha}) 30%, rgba(190,225,255,${alpha / 4}) 50%, transparent 70%)`,
          }
        } else {
          shape = {
            width: '1.5px',
            height: `${2 + p.depth * 3}rem`,
            background: `linear-gradient(transparent, rgba(190,223,255,${alpha}))`,
          }
        }

        return (
          <span
            key={i}
            className="absolute top-0 leading-none"
            style={{
              left: `${p.left}%`,
              animation: snow
                ? `snow ${28 - p.depth * 12}s linear ${p.delay}s infinite`
                : `rain ${2.2 - p.depth * 0.9}s linear ${p.delay}s infinite`,
              ...shape,
            }}
          >
            {crystal ? '✻' : null}
          </span>
        )
      })}
      {rain && RIPPLES.map((r, i) => (
        <span
          key={`ripple-${i}`}
          className="absolute w-20 h-5 border border-sky-200 rounded-[50%]"
          style={{ left: `${r.left}%`, bottom: `${r.bottom}vh`, animation: `ripple ${r.time}s ease-out ${r.delay}s infinite` }}
        />
      ))}
    </div>
  )
}

export default Effect