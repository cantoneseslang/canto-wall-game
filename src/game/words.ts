export type WordItem = {
  id: string
  hanzi: string
  jyutping: string
  shape: 'circle' | 'star' | 'hex' | 'square' | 'triangle'
  points: number
}

export const WORDS: WordItem[] = [
  { id: '1', hanzi: '水', jyutping: 'seoi2', shape: 'circle', points: 10 },
  { id: '2', hanzi: '火', jyutping: 'fo2', shape: 'star', points: 10 },
  { id: '3', hanzi: '山', jyutping: 'saan1', shape: 'square', points: 10 },
  { id: '4', hanzi: '心', jyutping: 'sam1', shape: 'hex', points: 10 },
  { id: '5', hanzi: '月', jyutping: 'jyut6', shape: 'triangle', points: 10 },
]

export type WordPack = { name: string; items: WordItem[] }

export const DEFAULT_PACK: WordPack = { name: 'Basic', items: WORDS }