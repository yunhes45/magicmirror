import { useState, useEffect } from 'react'
import dayjs from 'dayjs'

function Clock() {
  const [now, setNow] = useState(dayjs())

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(dayjs())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const hours = String(now.hour()).padStart(2, '0')
  const minutes = String(now.minute()).padStart(2, '0')

  return (
    <div className="flex flex-col gap-1 items-center">
      <div className="text-8xl font-light">
        {hours}:{minutes}
      </div>
      <div className="text-lg tracking-widest opacity-90">
        {now.format('YYYY년 MM월 DD일 dddd')}
      </div>
    </div>
  )
}

export default Clock