import { useState, useEffect } from 'react'
import dayjs from 'dayjs'

function Calendar() {
  const [current, setCurrent] = useState(dayjs())

  useEffect(() => {
    const now = dayjs()
    const msUntilMidnight = now.endOf('day').diff(now) + 1000
    const timeout = setTimeout(() => {
      setCurrent(dayjs())
    }, msUntilMidnight)
    return () => clearTimeout(timeout)
  }, [current])

  const startDay = current.startOf('month').day()
  const daysInMonth = current.daysInMonth()
  const today = current.date()
  const weeks = ['일', '월', '화', '수', '목', '금', '토']

  const days = []
  for (let i = 0; i < startDay; i++) days.push(null)
  for (let i = 1; i <= daysInMonth; i++) days.push(i)
  while (days.length < 42) days.push(null)

  return (
    <div className="flex flex-col gap-1 w-80 -ml-[0.9rem]">
      <div className="text-base tracking-widest pl-[0.9rem]">
        {current.format('YYYY년 MM월')}
      </div>
      <div className="grid grid-cols-7 text-center">
        {weeks.map((w) => (
          <div key={w} className="text-base font-bold py-1">{w}</div>
        ))}
        {days.map((day, i) => (
          <div
            key={i}
            className={`text-base py-1 ${
              day === today
                ? 'text-black bg-teal-400 rounded-full font-medium'
                : 'opacity-90'
            }`}
          >
            {day || '\u00a0'}
          </div>
        ))}
      </div>
    </div>
  )
}

export default Calendar