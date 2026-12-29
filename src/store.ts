import Dexie from 'dexie'
import { create } from 'zustand'
import type { V, Answer } from './game'
export type Run = {
  mode: string
  list: V[]
  scores: number[]
  repeat?: boolean
  result?: Answer
  date: string
}
export type RecordRow = {
  id: number
  points: number
  date: string
  mode: string
  total?: number
  l: number
}
const db = new Dexie('precision')
db.version(1).stores({ history: '++key,id,date', data: '' })
const history = db.table<RecordRow>('history'),
  data = db.table('data')
export const useGame = create<{
  ready: boolean
  run?: Run
  rows: RecordRow[]
  error: boolean
  load: () => Promise<void>
  save: (run?: Run, row?: RecordRow) => void
}>((set) => ({
  ready: false,
  rows: [],
  error: false,
  async load() {
    try {
      set({
        rows: await history.toArray(),
        run: await data.get('run'),
        ready: true,
      })
    } catch {
      set({ ready: true, error: true })
    }
  },
  save(run, row) {
    set((s) => ({ run, rows: row ? [...s.rows, row] : s.rows }))
    void db
      .transaction('rw', history, data, async () => {
        if (row) await history.add(row)
        if (run) await data.put(run, 'run')
        else await data.delete('run')
      })
      .catch(() => set({ error: true }))
  },
}))
