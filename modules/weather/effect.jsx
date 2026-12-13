// depth: 0은 멀리, 1은 가까이
const PARTICLES = Array.from({ length: 55 }, () => ({
  left: Math.random() * 110,
  depth: Math.random(),
  delay: -Math.random() * 30,
  sway: 3 + Math.random() * 4,
}))

const RIPPLES = Array.from({ length: 12 }, () => ({
  left: Math.random() * 100,
  bottom: Math.random() * 10,
  time: 2 + Math.random() * 2,
  delay: -Math.random() * 4,
}))

const KEYFRAMES = `
@keyframes snow {
  0% { transform: translateY(-5vh); opacity: 0 }
  15%, 75% { opacity: 1 }
  100% { transform: translateY(105vh); opacity: 0 }
}
@keyframes sway { from { transform: translateX(-2rem) } to { transform: translateX(2rem) } }
@keyframes spin { to { transform: rotate(360deg) } }
@keyframes rain {
  0% { transform: translate(0, -15vh) rotate(7deg); opacity: 0 }
  20%, 80% { opacity: 1 }
  100% { transform: translate(-14vh, 100vh) rotate(7deg); opacity: 0 }
}
@keyframes ripple {
  from { transform: scale(0); opacity: 0.6 }
  to { transform: scale(1); opacity: 0 }
}
`

function Snow() {
  return PARTICLES.map((p, i) => {
    const crystal = i % 7 === 0
    return (
      <span
        key={i}
        className="absolute top-0"
        style={{ left: `${p.left}%`, animation: `snow ${26 - p.depth * 12}s linear ${p.delay}s infinite` }}
      >
        <span
          className="block"
          style={{ animation: `sway ${p.sway}s ease-in-out ${p.delay}s infinite alternate` }}
        >
          {crystal ? (
            <span
              className="block text-white leading-none"
              style={{
                fontSize: `${0.6 + p.depth * 0.7}rem`,
                opacity: 0.3 + p.depth * 0.4,
                textShadow: '0 0 0.5rem #bfe3ff',
                animation: `spin ${p.sway * 3}s linear infinite`,
              }}
            >
              ✻
            </span>
          ) : (
            <span
              className="block rounded-full"
              style={{
                width: `${0.25 + p.depth * 0.6}rem`,
                height: `${0.25 + p.depth * 0.6}rem`,
                opacity: 0.2 + p.depth * 0.5,
                background: 'radial-gradient(circle, #fff 15%, rgba(190,225,255,0.4) 45%, transparent 70%)',
              }}
            />
          )}
        </span>
      </span>
    )
  })
}

function Rain() {
  return (
    <>
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="absolute top-0"
          style={{ left: `${p.left}%`, animation: `rain ${2 - p.depth * 0.9}s linear ${p.delay}s infinite` }}
        >
          <span
            className="block rounded-full"
            style={{
              width: '1.5px',
              height: `${1.5 + p.depth * 3}rem`,
              opacity: 0.15 + p.depth * 0.35,
              background: 'linear-gradient(transparent, #bfdfff)',
            }}
          />
        </span>
      ))}
      {RIPPLES.map((r, i) => (
        <span
          key={`ripple-${i}`}
          className="absolute w-16 h-4 border border-sky-200 rounded-[50%]"
          style={{ left: `${r.left}%`, bottom: `${r.bottom}vh`, animation: `ripple ${r.time}s ease-out ${r.delay}s infinite` }}
        />
      ))}
    </>
  )
}

function Effect({ code }) {
  const snow = (code >= 71 && code <= 77) || code === 85 || code === 86
  const rain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95
  if (!snow && !rain) return null

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <style>{KEYFRAMES}</style>
      {snow ? <Snow /> : <Rain />}
    </div>
  )
}

export default Effect