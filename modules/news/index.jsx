import { useState, useEffect } from 'react'
import axios from 'axios'

const RSS_URL = import.meta.env.DEV ? '/rss/rssdata/total_news.xml' : 'https://www.khan.co.kr/rss/rssdata/total_news.xml' // 경향 신문 (vite.config.js 프록시가 khan.co.kr로 전달)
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
    <div className="flex flex-col gap-1 w-[50vw] min-w-0 text-center">
        <div className="text-xs tracking-widest opacity-80 mb-1">NEWS</div>
        <div className="overflow-hidden" style={{ height: '4.5rem' }}>
        <div
            style={{
            transform: rolling ? 'translateY(-1.5rem)' : 'translateY(0)',
            transition: rolling ? 'transform 0.4s ease' : 'none',
            }}
        >
            {visible.map((title, i) => (
            <div key={i} className="text-sm" style={{ height: '1.5rem', lineHeight: '1.5rem', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                {title}
            </div>
            ))}
        </div>
        </div>
    </div>
    )
}

export default News