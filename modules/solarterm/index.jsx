import { useEffect, useState } from 'react'

const NAMES = [
  '춘분', '청명', '곡우', '입하', '소만', '망종',
  '하지', '소서', '대서', '입추', '처서', '백로',
  '추분', '한로', '상강', '입동', '소설', '대설',
  '동지', '소한', '대한', '입춘', '우수', '경칩',
]
const DAY = 86400000
const RAD = Math.PI / 180

const L0 = [
  [175347046, 0, 0], [3341656, 4.6692568, 6283.07585], [34894, 4.6261, 12566.1517],
  [3497, 2.7441, 5753.3849], [3418, 2.8289, 3.5231], [3136, 3.6277, 77713.7715],
  [2676, 4.4181, 7860.4194], [2343, 6.1352, 3930.2097], [1324, 0.7425, 11506.7698],
  [1273, 2.0371, 529.691], [1199, 1.1096, 1577.3435], [990, 5.233, 5884.927],
  [902, 2.045, 26.298], [857, 3.508, 398.149], [780, 1.179, 5223.694],
  [753, 2.533, 5507.553], [505, 4.583, 18849.228], [492, 4.205, 775.523],
  [357, 2.92, 0.067], [317, 5.849, 11790.629], [284, 1.899, 796.298],
  [271, 0.315, 10977.079], [243, 0.345, 5486.778], [206, 4.806, 2544.314],
  [205, 1.869, 5573.143], [202, 2.458, 6069.777], [156, 0.833, 213.299],
  [132, 3.411, 2942.463], [126, 1.083, 20.775], [115, 0.645, 0.98],
  [103, 0.636, 4694.003], [102, 0.976, 15720.839], [102, 4.267, 7.114],
  [99, 6.21, 2146.17], [98, 0.68, 155.42], [86, 5.98, 161000.69],
  [85, 1.3, 6275.96], [85, 3.67, 71430.7], [80, 1.81, 17260.15],
]

const L1 = [
  [628331966747, 0, 0], [206059, 2.678235, 6283.07585], [4303, 2.6351, 12566.1517],
  [425, 1.59, 3.523], [119, 5.796, 26.298], [109, 2.966, 1577.344],
  [93, 2.59, 18849.23], [72, 1.14, 529.69], [68, 1.87, 398.15],
  [67, 4.41, 5507.55],
]

const L2 = [
  [52919, 0, 0], [8720, 1.0721, 6283.0758], [309, 0.867, 12566.152],
]

const sum = (terms, t) => terms.reduce((s, [A, B, C]) => s + A * Math.cos(B + C * t), 0)

function termIndex(ms) {
  const jd = (ms + 69000) / DAY + 2440587.5
  const t = (jd - 2451545) / 365250
  const T = t * 10
  const L = (sum(L0, t) + sum(L1, t) * t + sum(L2, t) * t * t) / 1e8 / RAD
  const node = (125.04452 - 1934.136261 * T) * RAD
  const sunL = (280.4665 + 36000.7698 * T) * RAD
  const moonL = (218.3165 + 481267.8813 * T) * RAD
  const lon = L + 180 + (-0.09033 - 17.2 * Math.sin(node) - 1.32 * Math.sin(2 * sunL) - 0.23 * Math.sin(2 * moonL) - 20.4898) / 3600
  return Math.floor((((lon % 360) + 360) % 360) / 15)
}

function nextTerm(now) {
  const start = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - 9 * 3600000
  for (let days = 0; days <= 17; days++) {
    const from = start + days * DAY
    const index = termIndex(from + DAY)
    if (termIndex(from) !== index) return { name: NAMES[index], days }
  }
  return null
}

export default function SolarTerm() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(id)
  }, [])

  const term = nextTerm(now)
  if (!term) return null

  return (
    <div className="ml-8 mt-[33px] text-4xl leading-relaxed text-white/90" style={{ fontFamily: "'Hi Melody', cursive" }}>
      {term.days === 0 ? `오늘은 ${term.name}` : `${term.name} D-${term.days}`}
    </div>
  )
}