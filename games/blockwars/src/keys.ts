// Ktore klawisze sa teraz wcisniete. Zapisuje to input.ts, a czyta bohater.
export const keys = new Set<string>()
export const fast = { key: null as string | null } // klawisz, ktory wlaczyl szybki ruch (dwa szybkie klikniecia)

export function releaseAllKeys() {
  keys.clear()
  fast.key = null
}
