import { useEffect, useRef, useState } from 'react'
import annyang from 'annyang'
import type { WordItem } from './words'

function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, '')
}

export function useSpeechJudge(word: WordItem) {
  const matchedRef = useRef(false)
  const [listening, setListening] = useState(false)

  useEffect(() => { matchedRef.current = false }, [word.id])

  function onTranscript(text: string) {
    const t = normalize(text)
    const jp = normalize(word.jyutping)
    if (t.includes(jp)) {
      matchedRef.current = true
    }
  }

  function startListen() {
    matchedRef.current = false
    setListening(true)
    const w = window as any
    if (w.SpeechRecognition || w.webkitSpeechRecognition) {
      const SR: any = w.SpeechRecognition || w.webkitSpeechRecognition
      const recog = new SR()
      recog.lang = 'yue-HK'
      recog.continuous = true
      recog.interimResults = true
      recog.onresult = (ev: any) => {
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const res = ev.results[i]
          const str = res[0].transcript
          onTranscript(str)
        }
      }
      recog.onend = () => { if (listening) recog.start() }
      recog.start()
      w.__recognizer = recog
    } else if (annyang) {
      annyang.removeCommands()
      annyang.addCallback('result', (phrases: string[]) => {
        phrases.forEach(onTranscript)
      })
      try { annyang.start({ autoRestart: true, continuous: true }) } catch {}
    }
  }

  function stopListen() {
    setListening(false)
    const w = window as any
    const recog = w.__recognizer
    if (recog && recog.stop) try { recog.stop() } catch {}
    if (annyang) try { annyang.abort() } catch {}
  }

  return { startListen, stopListen, matchedRef, listening }
}