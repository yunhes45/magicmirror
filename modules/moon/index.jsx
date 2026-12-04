import { useState, useEffect } from 'react'

const CYCLE = 29.530588853                          // 달의 주기(일)
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14)       // 기준이 되는 삭
const NAMES = ['삭', '초승달', '상현달', '차오르는 달', '보름달', '기우는 달', '하현달', '그믐달']
const R = 45

// 0 = 삭, 0.5 = 보름, 1에 가까우면 다시 삭
function getPhase() {
  const days = (Date.now() - NEW_MOON) / 86400000
  return (days % CYCLE) / CYCLE
}

// 달의 밝은 부분 모양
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

  return (
    <div className="flex flex-col items-center gap-2">
      <svg viewBox="-50 -50 100 100" className="w-32 h-32" style={{ filter: 'drop-shadow(0 0 12px rgba(255,217,102,0.5))' }}>
        <circle r={R} fill="white" opacity="0.12" />
        {/* 보름이 지나면 좌우를 뒤집는다 */}
        <path d={moonPath(phase)} fill="#FFD966" transform={phase > 0.5 ? 'scale(-1 1)' : undefined} />
      </svg>
      <div className="text-base text-white">{name}</div>
      <div className="text-sm opacity-80">{toFull === 0 ? '오늘은 보름' : `보름까지 ${toFull}일`}</div>
    </div>
  )
}

export default Moon