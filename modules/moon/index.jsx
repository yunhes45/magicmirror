import { useState, useEffect } from 'react'

const CYCLE = 29.530588853
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14)
const NAMES = ['삭', '초승달', '상현달', '차오르는 달', '보름달', '기우는 달', '하현달', '그믐달']
const R = 45

const CRATERS = [
  [-18, -16, 9], [12, -22, 5], [20, 6, 11], [-6, 14, 7],
  [-26, 8, 4], [8, 28, 5], [30, -14, 3], [2, -4, 3],
]

const STARS = [
  { top: '4%', left: '-18%', size: 4, delay: '0s' },
  { top: '24%', left: '112%', size: 3, delay: '1.2s' },
  { top: '72%', left: '-10%', size: 2, delay: '2.1s' },
  { top: '82%', left: '104%', size: 4, delay: '0.6s' },
]

const ANIMATIONS = `
@keyframes moon-float {
  0%, 100% { transform: translate(-14px, 0) rotate(-10deg); }
  25% { transform: translate(0, -18px) rotate(0deg); }
  50% { transform: translate(14px, 0) rotate(10deg); }
  75% { transform: translate(0, 12px) rotate(0deg); }
}
@keyframes moon-glow {
  0%, 100% { opacity: 0.45; transform: scale(0.92); }
  50% { opacity: 1; transform: scale(1.08); }
}
@keyframes moon-star {
  0%, 100% { opacity: 0.15; transform: scale(0.7); }
  50% { opacity: 1; transform: scale(1.2); }
}
`

function getPhase() {
  const days = (Date.now() - NEW_MOON) / 86400000
  return (days % CYCLE) / CYCLE
}

function moonPath(phase) {
  const k = Math.cos(2 * Math.PI * phase)
  const sweep = k > 0 ? 0 : 1
  return `M 0 ${-R} A ${R} ${R} 0 0 1 0 ${R} A ${Math.abs(k) * R} ${R} 0 0 ${sweep} 0 ${-R}`
}

function Moon() {
  const [phase, setPhase] = useState(getPhase)

  useEffect(() => {
    const timer = setInterval(() => setPhase(getPhase()), 60 * 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  const name = NAMES[Math.round(phase * 8) % 8]
  const toFull = Math.round(((0.5 - phase + 1) % 1) * CYCLE) % 30
  const lit = moonPath(phase)

  return (
    <div className="flex flex-col items-center gap-4">
      <style>{ANIMATIONS}</style>
      <div className="relative w-48 h-48" style={{ animation: 'moon-float 7s ease-in-out infinite' }}>
        <div
          className="absolute -inset-10 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255,217,102,0.45), rgba(255,217,102,0.12) 45%, transparent 70%)',
            animation: 'moon-glow 5s ease-in-out infinite',
          }}
        />
        {STARS.map(star => (
          <span
            key={star.delay}
            className="absolute rounded-full bg-white"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              animation: `moon-star 3s ease-in-out ${star.delay} infinite`,
            }}
          />
        ))}
        <svg viewBox="-50 -50 100 100" className="relative w-full h-full">
          <defs>
            <radialGradient id="moon-fill" cx="35%" cy="35%" r="75%">
              <stop offset="0%" stopColor="#FFF6D5" />
              <stop offset="100%" stopColor="#F2C14E" />
            </radialGradient>
            <clipPath id="moon-lit">
              <path d={lit} />
            </clipPath>
          </defs>
          <circle r={R} fill="white" opacity="0.1" />
          <g transform={phase > 0.5 ? 'scale(-1 1)' : undefined}>
            <path d={lit} fill="url(#moon-fill)" />
            <g clipPath="url(#moon-lit)" fill="#B98F2E" opacity="0.3">
              {CRATERS.map(([x, y, r]) => (
                <circle key={`${x},${y}`} cx={x} cy={y} r={r} />
              ))}
            </g>
          </g>
        </svg>
      </div>
      <div className="text-lg text-white">{name}</div>
      <div className="text-sm opacity-80">{toFull === 0 ? '오늘은 보름' : `보름까지 ${toFull}일`}</div>
    </div>
  )
}

export default Moon