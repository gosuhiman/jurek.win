import type { Group } from 'three'
import type { World } from './types.ts'
type Events = { monsterDefeated: [Group]; worldCleared: [World]; heroDefeated: [] }
type Handlers = { [K in keyof Events]: ((...args: Events[K]) => void)[] }
const listeners: Handlers = { monsterDefeated: [], worldCleared: [], heroDefeated: [] }

export function on<K extends keyof Events>(name: K, listener: (...args: Events[K]) => void) {
  listeners[name].push(listener)
}
export function emit<K extends keyof Events>(name: K, ...args: Events[K]) {
  const handlers: Handlers[K] = listeners[name]
  for (const listener of handlers) listener(...args)
}
