import config from './config.js'

export default function Text() {
  if (!config.text) return null

  return (
    <div className="mb-0 text-4xl leading-snug text-center text-white/90 whitespace-pre-line" style={{ fontFamily: "'Hi Melody', cursive" }}>
      {config.text}
    </div>
  )
}