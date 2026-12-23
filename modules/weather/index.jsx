import { useState, useEffect } from 'react'
import axios from 'axios'
import dayjs from 'dayjs'
import config from './config.js'
import Effect from './effect.jsx'

const weatherCodes = {
  0: '맑음',
  1: '대체로 맑음', 2: '부분 흐림', 3: '흐림',
  45: '안개', 48: '안개',
  51: '이슬비', 53: '이슬비', 55: '이슬비',
  56: '어는 비', 57: '어는 비',
  61: '비', 63: '비', 65: '비',
  66: '어는 비', 67: '어는 비',
  71: '눈', 73: '눈', 75: '눈',
  77: '싸락눈',
  80: '소나기', 81: '소나기', 82: '소나기',
  85: '눈 소나기', 86: '눈 소나기',
  95: '뇌우', 96: '뇌우', 99: '뇌우',
}

function getIcon(code) {
  if (code >= 95) return '⛈️'
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return '❄️'
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return '🌧️'
  if (code === 45 || code === 48) return '🌫️'
  if (code === 3) return '☁️'
  if (code === 1 || code === 2) return '⛅'
  return '☀️'
}

function getMessage(code, max, min) {
  if (code >= 95) return '천둥번개가 쳐요. 외출, 운전 조심하세요'
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return '눈 소식이 있어요. 길, 운전 조심하세요'
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return '비 소식이 있어요. 우산 챙기고 운전 조심하세요'

  // 화면에 보이는 값과 같게 반올림해서 비교
  const high = Math.round(max)
  const low = Math.round(min)

  if (high < 0) return '하루 종일 영하예요. 단단히 입으세요'
  if (low < 0) return '아침저녁은 영하예요. 따뜻하게 입으세요'
  if (high >= 33) return '폭염이에요. 물 자주 드세요'
  if (high >= 28) return '더운 날이에요. 시원하게 입으세요'
  if (high - low >= 10) return '일교차가 커요. 겉옷 챙기세요'
  if (high < 10) return '쌀쌀해요. 두툼하게 입으세요'
  if (high < 17) return '선선해요. 겉옷 챙기세요'
  if (code <= 1) return '맑은 하루예요'
  return '좋은 하루 보내세요'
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

  const message = getMessage(
    daily.weathercode[0],
    daily.temperature_2m_max[0],
    daily.temperature_2m_min[0],
  )

  return (
    <div className="flex flex-col items-start gap-4">
      <Effect code={73} />
      <div className="text-xl tracking-widest opacity-80">{config.city}</div>
      <div className="flex items-center gap-4">
        <div className="text-7xl font-light">{temp}°</div>
        <div className="text-5xl grayscale brightness-150 opacity-80">{getIcon(code)}</div>
      </div>
      <div className="text-base opacity-90">지금 {weatherCodes[code] || '알 수 없음'}</div>
      <div className="flex flex-col gap-2 w-72">
        {daily.time.map((date, i) => (
          <div key={i} className={`flex justify-between text-sm whitespace-nowrap ${i === 0 ? 'text-white font-bold' : ''}`}>
            <span className={`w-24 ${i === 0 ? '' : 'opacity-80'}`}>{i === 0 ? '오늘' : dayjs(date).format('MM/DD ddd')}</span>
            <span className="flex-1 text-center">{weatherCodes[daily.weathercode[i]] || '-'}</span>
            <span className="w-24 text-right">{Math.round(daily.temperature_2m_max[i])}° / {Math.round(daily.temperature_2m_min[i])}°</span>
          </div>
        ))}
      </div>
      <div className="w-72 text-xl font-bold text-white break-keep line-clamp-2">{message}</div>
    </div>
  )
}

export default Weather