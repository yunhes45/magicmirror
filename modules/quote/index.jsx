import { useState, useEffect } from 'react'
import config from './config.js'

const SHOW_TIME = 7000  // 문구가 바뀌는 간격
const FADE_TIME = 1200  // 사라지거나 나타나는 시간
const PAUSE_TIME = 0    // 빈 화면으로 쉬는 시간

function Quote() {
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    let timeout
    const timer = setInterval(() => {
      setVisible(false)                 // 1. 서서히 사라지기
      timeout = setTimeout(() => {
        setIndex(prev => (prev + 1) % config.texts.length)  // 2. 문구 교체
        setVisible(true)                // 3. 서서히 나타나기
      }, FADE_TIME + PAUSE_TIME)
    }, SHOW_TIME)

    return () => {
      clearInterval(timer)
      clearTimeout(timeout)
    }
  }, [])

  return (
    <div
      className={`translate-y-24 max-w-3xl px-6 text-center text-5xl text-white break-keep whitespace-pre-line transition-opacity ease-in-out ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ transitionDuration: `${FADE_TIME}ms`, fontFamily: "'Hi Melody', cursive" }}
    >
      {config.texts[index]}
    </div>
  )
}

export default Quote