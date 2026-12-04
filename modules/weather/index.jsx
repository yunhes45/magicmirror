import { useState, useEffect } from 'react'
import axios from 'axios'
import dayjs from 'dayjs'
import config from './config.js'

const weatherCodes = {
  0: '맑음',
  1: '대체로 맑음', 2: '부분 흐림', 3: '흐림',
  45: '안개', 48: '안개',
  51: '이슬비', 53: '이슬비', 55: '이슬비',
  61: '비', 63: '비', 65: '비',
  71: '눈', 73: '눈', 75: '눈',
  80: '소나기', 81: '소나기', 82: '소나기',
  95: '뇌우', 96: '뇌우', 99: '뇌우',
}

function Weather() {
  const [weather, setWeather] = useState(null)

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await axios.get('https://api.open-meteo.com/v1/forecast', {
          params: {
            latitude: config.lat,
            longitude: config.lon,
            current: 'temperature_2m,weathercode',
            daily: 'temperature_2m_max,temperature_2m_min,weathercode',
            timezone: 'Asia/Seoul',
            forecast_days: 7,
          }
        })
        setWeather(res.data)
      } catch (err) {
        console.error(err)
      }
    }

    fetchWeather()
    const interval = setInterval(fetchWeather, 30 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  if (!weather) return <div className="text-sm opacity-80">날씨 로딩 중...</div>

  const temp = Math.round(weather.current.temperature_2m)
  const code = weather.current.weathercode
  const daily = weather.daily

  return (
    <div className="flex flex-col items-start gap-4">
      <div className="text-xl tracking-widest opacity-80">{config.city}</div>
      <div className="text-7xl font-light">{temp}°</div>
      <div className="text-base opacity-90">{weatherCodes[code] || '알 수 없음'}</div>
      <div className="flex flex-col gap-2 w-72">
        {daily.time.map((date, i) => (
          <div key={i} className="flex justify-between text-sm whitespace-nowrap">
            <span className="opacity-80 w-24">{i === 0 ? '오늘' : dayjs(date).format('MM/DD ddd')}</span>
            <span className="flex-1 text-center">{weatherCodes[daily.weathercode[i]] || '-'}</span>
            <span className="w-24 text-right">{Math.round(daily.temperature_2m_max[i])}° / {Math.round(daily.temperature_2m_min[i])}°</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Weather