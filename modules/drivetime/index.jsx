import { useState, useEffect } from 'react'
import axios from 'axios'

const REFRESH_TIME = 5 * 60 * 1000 // 평소 갱신 간격
const RETRY_TIME = 2 * 60 * 1000   // 실패했을 때 다시 시도

function formatTime(sec) {
  const min = Math.max(1, Math.round(sec / 60))
  if (min < 60) return `${min}분`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h}시간 ${m}분` : `${h}시간`
}

function DriveTime() {
  const [routes, setRoutes] = useState([]) // [{ id, from, to }]
  const [times, setTimes] = useState({})

  useEffect(() => {
    let timer
    let stopped = false

    const run = async () => {
      let failed
      try {
        const { data: list } = await axios.get('/route')
        setRoutes(list)

        const results = await Promise.allSettled(list.map(r => axios.get(`/route/${r.id}`)))

        // 성공한 것만 갱신하고, 실패하면 이전 값을 유지
        setTimes(prev => {
          const next = { ...prev }
          results.forEach((r, i) => {
            if (r.status === 'fulfilled') next[list[i].id] = r.value.data.duration
          })
          return next
        })
        failed = results.some(r => r.status === 'rejected')
      } catch {
        failed = true
      }

      if (stopped) return
      timer = setTimeout(run, failed ? RETRY_TIME : REFRESH_TIME)
    }

    run()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [])

  // 키 값을 받는 모듈은 키가 없을 시 화면에서 제거
  if (routes.length === 0) return null

  return (
    <div className="flex flex-col gap-2 w-96">
      <div className="text-xs tracking-widest opacity-80 mb-1">DRIVE TIME</div>
      {routes.map(r => (
        <div key={r.id} className="flex items-center justify-between gap-3 text-base">
          <span className="opacity-80 truncate">
            {r.from}
            <svg className="inline-block mx-2 w-12 h-4 align-middle" viewBox="0 0 48 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12h34" strokeDasharray="0.1 5" />
                <path d="M38 6l6 6-6 6" />
            </svg>
            <span class="font-bold">{r.to}</span>
          </span>
          <span className="text-white font-bold whitespace-nowrap">
            {times[r.id] ? formatTime(times[r.id]) : '--'}
          </span>
        </div>
      ))}
    </div>
  )
}

export default DriveTime