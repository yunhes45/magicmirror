export default function routePlugin(env) {
  const cache = new Map()
  const TTL = 3 * 60 * 1000 // 새로고침해도 호출이 쌓이지 않게 3분 캐시

  // .env의 ROUTE{번호}_FROM / _TO 가 둘 다 있는 번호만 목록으로 쓴다
  const routeIds = () =>
    Object.keys(env)
      .map(k => k.match(/^ROUTE(\d+)_FROM$/)?.[1])
      .filter(id => id && env[`ROUTE${id}_TO`])
      .sort((a, b) => a - b)

  return {
    name: 'route-proxy',
    configureServer(server) {
      server.middlewares.use('/route', async (req, res) => {
        const send = (status, body) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.setHeader('Cache-Control', 'no-store')
          res.end(JSON.stringify(body))
        }

        const id = req.url.split('?')[0].replace(/\//g, '')

        // 목록: 번호와 이름만 내려주고 좌표는 내려주지 않는다
        if (id === '') {
          return send(200, routeIds().map(i => ({
            id: i,
            from: env[`ROUTE${i}_FROM_NAME`] || '출발',
            to: env[`ROUTE${i}_TO_NAME`] || `경로${i}`,
          })))
        }

        const origin = env[`ROUTE${id}_FROM`]
        const dest = env[`ROUTE${id}_TO`]
        if (!env.KAKAO_REST_KEY || !origin || !dest) return send(404, { error: 'not configured' })

        const hit = cache.get(id)
        if (hit && Date.now() - hit.time < TTL) return send(200, hit.data)

        try {
          const url = new URL('https://apis-navi.kakaomobility.com/v1/directions')
          url.searchParams.set('origin', origin)
          url.searchParams.set('destination', dest)
          url.searchParams.set('summary', 'true')
          const r = await fetch(url, {
            headers: { Authorization: `KakaoAK ${env.KAKAO_REST_KEY}` },
            signal: AbortSignal.timeout(10000),
          })
          const json = await r.json()
          const route = json.routes?.[0]
          if (!r.ok || route?.result_code !== 0) return send(502, { error: 'route failed' })

          const data = { duration: route.summary.duration, distance: route.summary.distance }
          cache.set(id, { time: Date.now(), data })
          send(200, data)
        } catch (e) {
          console.error('[route]', e.message)
          send(502, { error: 'request failed' })
        }
      })
    },
  }
}