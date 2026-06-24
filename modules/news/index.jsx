import { useState, useEffect } from 'react'
import axios from 'axios'

const RSS_URL = 'https://www.khan.co.kr/rss/rssdata/total_news.xml' // 경향 신문
const DISPLAY_COUNT = 3

function News() {
  const [items, setItems] = useState([])
  const [index, setIndex] = useState(0)
  const [rolling, setRolling] = useState(false)

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await axios.get(RSS_URL)
        const parser = new DOMParser()
        const xml = parser.parseFromString(res.data, 'text/xml')
        const titles = [...xml.querySelectorAll('item title')]
          .map(el => el.textContent)
          .slice(0, 20)
        setItems(titles)
      } catch (err) {
        console.error(err)
      }
    }

    fetchNews()
    const interval = setInterval(fetchNews, 10 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (items.length === 0) return
    const timer = setInterval(() => {
      setRolling(true)
      setTimeout(() => {
        setIndex(prev => (prev + 1) % items.length)
        setRolling(false)
      }, 400)
    }, 3000)
    return () => clearInterval(timer)
  }, [items])

  const visible = [
    ...items.slice(index, index + DISPLAY_COUNT + 1),
  ]

    return (
    <div className="flex flex-col gap-1">
        <div className="text-xs tracking-widest opacity-60 mb-1">NEWS</div>
        <div className="overflow-hidden" style={{ height: '72px' }}>
        <div
            style={{
            transform: rolling ? 'translateY(-24px)' : 'translateY(0)',
            transition: rolling ? 'transform 0.4s ease' : 'none',
            }}
        >
            {visible.map((title, i) => (
            <div key={i} className="text-sm opacity-80 max-w-xs" style={{ height: '24px', lineHeight: '24px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                {title}
            </div>
            ))}
        </div>
        </div>
    </div>
    )
}

export default News