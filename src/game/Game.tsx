import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrthographicCamera } from '@react-three/drei'
import { z } from 'zod'
import { LevelScene } from './LevelScene'
import { useSpeechJudge } from './speech'
import type { WordItem } from './words'
import { addScore, readBoard } from './leaderboard'

export type ShapeKind = 'circle' | 'star' | 'hex' | 'square' | 'triangle'

const GameConfigSchema = z.object({
  timeLimitSec: z.number().min(10).max(600).default(60),
  baseSpeed: z.number().min(0.8).max(6).default(2.2),
  wallIntervalSec: z.number().min(0.4).max(5).default(1.6),
})
export type GameConfig = z.infer<typeof GameConfigSchema>

const defaultConfig: GameConfig = { timeLimitSec: 60, baseSpeed: 2.2, wallIntervalSec: 1.6 }

export function Game() {
  const [phase, setPhase] = useState<'title'|'playing'|'gameover'>('title')
  const [remaining, setRemaining] = useState(defaultConfig.timeLimitSec)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [current] = useState<WordItem>(() => ({ hanzi: '水', jyutping: 'seoi2', id: '1', shape: 'circle', points: 10 }))

  const videoRef = useRef<HTMLVideoElement>(null)
  const { startListen, stopListen, matchedRef, listening } = useSpeechJudge(current)

  const isRunning = phase === 'playing'

  // difficulty curve: speed increases with score and combo
  const speed = useMemo(() => defaultConfig.baseSpeed + Math.min(3, score * 0.05 + combo * 0.1), [score, combo])

  // camera setup
  useEffect(() => {
    async function enable() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: true })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
      } catch (e) { console.error(e) }
    }
    enable()
  }, [])

  // countdown timer
  useEffect(() => {
    if (!isRunning) return
    const id = setInterval(() => setRemaining(r => {
      if (r <= 1) { setPhase('gameover'); return 0 }
      return r - 1
    }), 1000)
    return () => clearInterval(id)
  }, [isRunning])

  const handlePass = useCallback(() => {
    // combo & score
    setCombo(c => c + 1)
    setScore(s => s + 10 + Math.min(50, (combo + 1) * 2))
  }, [combo])

  // listen to matched flag at collision (LevelScene calls onWallPassed only if matched)

  const startGame = useCallback(() => {
    setScore(0)
    setCombo(0)
    setRemaining(defaultConfig.timeLimitSec)
    setPhase('playing')
    startListen()
  }, [startListen])
  const stopGame = useCallback(() => { setPhase('gameover'); stopListen() }, [stopListen])
  const toTitle = useCallback(() => { setPhase('title') }, [])

  const board = useMemo(() => readBoard(), [phase])

  useEffect(() => {
    if (phase === 'gameover') {
      addScore({ name: 'YOU', score, combo, date: new Date().toISOString() })
    }
  }, [phase])

  return (
    <div className="camera-stage">
      <video ref={videoRef} className="camera-video" playsInline muted />
      <div className="game-overlay">
        <Canvas orthographic className="conveyor">
          <OrthographicCamera makeDefault position={[0,0,10]} />
          <LevelScene
            isRunning={isRunning}
            word={current}
            speed={speed}
            matched={matchedRef.current}
            onWallPassed={() => handlePass()}
          />
        </Canvas>
      </div>
      <div className="ui-layer">
        {phase !== 'playing' && (
          <div style={{position:'absolute',inset:0,display:'grid',placeItems:'center',background:'linear-gradient(transparent, rgba(0,0,0,.6))'}}>
            {phase==='title' && (
              <div style={{textAlign:'center'}}>
                <div className="prompt">発音で壁を通過させよう</div>
                <div className="jyutping">カメラとマイクを許可して開始</div>
                <div className="jyutping" style={{fontSize:14,opacity:.8,marginTop:6}}>iOS/Safariではサイレントモード解除・サイト設定から「マイク」「カメラ」を許可してください。</div>
                <button className="mic-button" onClick={startGame}>スタート 🎤</button>
              </div>
            )}
            {phase==='gameover' && (
              <div style={{textAlign:'center'}}>
                <div className="prompt">タイムアップ</div>
                <div className="jyutping">スコア {score}　最大コンボ {combo}</div>
                <div className="score" style={{marginTop:12}}>ランキング</div>
                <div style={{marginTop:8}}>
                  {board.slice(0,5).map((e, i) => (
                    <div key={i} style={{opacity:.9}}>{i+1}. {e.name} — {e.score}</div>
                  ))}
                </div>
                <div style={{marginTop:12,display:'flex',gap:12,justifyContent:'center'}}>
                  <button className="mic-button" onClick={startGame}>もう一度</button>
                  <button className="mic-button" onClick={toTitle}>タイトル</button>
                </div>
              </div>
            )}
          </div>
        )}
        <div className="top-bar">
          <div>
            <div className="prompt">{current.hanzi}</div>
            <div className="jyutping">{current.jyutping}</div>
          </div>
        </div>
        <div />
        <div className="bottom-bar">
          <div className="hint">
            {isRunning ? '同じ発音で発声して壁を通過させよう！' : 'マイクとカメラの許可後、スタートを押してください。'}
            <br />残り時間: {remaining}s　得点: {score}　コンボ: {combo}
            <br />省電力モードでは性能が落ちる場合があります。
          </div>
          {isRunning && (
            <button className={`mic-button ${listening ? 'active':''}`} onClick={stopGame}>
              ■
            </button>
          )}
        </div>
      </div>
    </div>
  )
}