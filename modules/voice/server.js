import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import readline from 'node:readline'
import config from './config.js'

const WAKE_REPLY = '안녕하세요' // "헤이 미러"만 말했을 때 하는 대답. "네?" 같은 걸로 바꿔도 돼요
const RESUME_DELAY = 700       // 말이 끝난 뒤 이만큼 기다렸다가 다시 들어요 (메아리 방지)

export default function voicePlugin(env) {
  const dir = path.resolve('modules/voice')
  const py = path.join(dir, '.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python')

  return {
    name: 'voice',
    configureServer(server) {
      // config.js에서 enabled를 켠 거울에서만 음성을 쓴다
      if (!config.enabled) return

      // 가상환경이 없으면 음성 기능만 끄고 나머지는 그대로 돌아가요
      if (!fs.existsSync(py)) {
        console.warn('[voice] .venv가 없어서 음성 기능을 건너뛰어요')
        return
      }

      const clients = new Set()
      const broadcast = event => {
        const data = `data: ${JSON.stringify(event)}\n\n`
        for (const res of clients) res.write(data)
      }

      const childEnv = { PYTHONUTF8: '1', HF_HUB_DISABLE_SYMLINKS_WARNING: '1' }
      for (const k of ['VOICE_NAME', 'VOICE_SPEED']) if (env[k]) childEnv[k] = env[k]

      // 파이썬 프로세스를 띄우고, 죽으면 3초 뒤 다시 살려요
      const run = (name, file, onEvent, onExit) => {
        let child
        let stopped = false
        const start = () => {
          child = spawn(py, [path.join(dir, file)], {
            env: { ...process.env, ...childEnv },
            stdio: ['pipe', 'pipe', 'pipe'],
          })
          child.stdin.on('error', () => {})
          readline.createInterface({ input: child.stdout }).on('line', line => {
            try { onEvent(JSON.parse(line)) } catch { /* JSON이 아닌 줄은 무시 */ }
          })
          child.stderr.on('data', d => process.stderr.write(`[${name}] ${d}`))
          child.on('exit', code => {
            onExit?.()
            if (stopped) return
            console.error(`[voice] ${name} 종료(${code}), 3초 뒤 다시 시작`)
            setTimeout(start, 3000)
          })
        }
        start()
        return {
          send: obj => child?.stdin.writable && child.stdin.write(JSON.stringify(obj) + '\n'),
          stop: () => { stopped = true; child?.kill() },
        }
      }

      let resumeTimer
      const speaker = run('speaker', 'speaker.py', e => {
        broadcast(e)
        // 말하는 동안은 듣기를 멈춰서 자기 목소리를 못 듣게 해요
        if (e.type === 'speaking') {
          clearTimeout(resumeTimer)
          listener.send({ cmd: 'pause' })
        } else if (e.type === 'done') {
          resumeTimer = setTimeout(() => listener.send({ cmd: 'resume' }), RESUME_DELAY)
        }
      }, () => listener?.send({ cmd: 'resume' }))

      const listener = run('listener', 'listener.py', e => {
        broadcast(e)
        if (e.type === 'wake' && !e.oneshot) speaker.send({ text: WAKE_REPLY })
      })

      const stop = () => { listener.stop(); speaker.stop() }
      server.httpServer?.on('close', stop)
      process.on('exit', stop)

      // 브라우저가 듣기 이벤트를 받는 통로 (SSE)
      server.middlewares.use('/voice/events', (req, res) => {
        res.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        })
        res.write(': ok\n\n')
        clients.add(res)
        req.on('close', () => clients.delete(res))
      })

      // 브라우저가 "이 문장을 말해 줘"라고 보내는 통로
      server.middlewares.use('/voice/speak', (req, res) => {
        if (req.method !== 'POST') { res.statusCode = 405; return res.end() }
        let body = ''
        req.on('data', c => { if (body.length < 2000) body += c })
        req.on('end', () => {
          try {
            const text = String(JSON.parse(body).text ?? '').trim().slice(0, 300)
            if (text) speaker.send({ text })
            res.statusCode = 204
          } catch {
            res.statusCode = 400
          }
          res.end()
        })
      })
    },
  }
}