export type ScoreEntry = { name: string; score: number; combo: number; date: string }
const KEY = 'canto-wall-leaderboard'

export function readBoard(): ScoreEntry[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const data = JSON.parse(raw)
    if (Array.isArray(data)) return data as ScoreEntry[]
    return []
  } catch {
    return []
  }
}

export function addScore(entry: ScoreEntry) {
  const board = readBoard()
  board.push(entry)
  board.sort((a, b) => b.score - a.score)
  localStorage.setItem(KEY, JSON.stringify(board.slice(0, 20)))
}