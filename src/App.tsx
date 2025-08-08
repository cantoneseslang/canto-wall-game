import { Suspense } from 'react'
import './App.css'
import { Game } from './game/Game'

function App() {
  return (
    <div className="app-root">
      <Suspense fallback={<div className="loading">Loading…</div>}>
        <Game />
      </Suspense>
    </div>
  )
}

export default App
