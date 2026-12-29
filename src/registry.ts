import { games } from './game'
import { Scene } from './Scene'
export const registry = games.map((game) => ({ ...game, Visual: Scene }))
