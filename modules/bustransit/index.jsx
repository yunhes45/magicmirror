import { useState, useEffect } from 'react'
import axios from 'axios'
import config from './config.js'

const API_KEY = import.meta.env.VITE_BUS_API_KEY

function Transit() {
  const [arrivals, setArrivals] = useState({})

  useEffect(() => {
    const fetchAll = async () => {
      const result = {}
      for (const stopId of config.busStops) {
        try {
          const res = await axios.get('http://ws.bus.go.kr/api/rest/arrive/getArrInfoByRouteAll', {
            params: {
              ServiceKey: API_KEY,
              arsId: stopId,
              resultType: 'json',
            }
          })
          const items = res.data.msgBody?.itemList || []
          console.log("res:", res.data)
          result[stopId] = items.slice(0, 3)
        } catch (err) {
          console.error(err)
        }
      }
      setArrivals(result)
    }

    fetchAll()
    const interval = setInterval(fetchAll, 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col gap-4">
      <div className="text-xs tracking-widest opacity-60">BUS</div>
      {config.busStops.map(stopId => (
        <div key={stopId} className="flex flex-col gap-1">
          <div className="text-xs opacity-40">{stopId}</div>
          {arrivals[stopId]?.length > 0 ? (
            arrivals[stopId].map((item, i) => (
              <div key={i} className="flex gap-4 text-sm opacity-80">
                <span className="w-16">{item.rtNm}</span>
                <span className="opacity-60">{item.arrmsg1}</span>
              </div>
            ))
          ) : (
            <div className="text-sm opacity-40">로딩 중...</div>
          )}
        </div>
      ))}
    </div>
  )
}

export default Transit