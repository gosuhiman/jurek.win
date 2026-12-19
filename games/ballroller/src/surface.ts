import { MathUtils } from 'three'
export function createSurface(map: string[], TILE: number) {
  const ROWS = map.length
  const COLS = map[0].length
  const isRoad = (r: number, c: number) => r >= 0 && r < ROWS && c >= 0 && c < COLS && map[r][c] !== '.'
  const tileX = (c: number) => (c - Math.floor(COLS / 2)) * TILE
  const tileZ = (r: number) => (r - (ROWS - 1)) * TILE // dół mapy = blisko, góra = daleko z przodu

  // ---------- POCHYŁY TEREN I DZIURY ----------
  const SLOPE_H = 1.2 // jak wysoko podnosi się pochyły teren
  const HOLE_R = 1.6 // wielkość dziury
  const DIP_R = 2.6 // wielkość dołka
  const DIP_DEPTH = 0.55 // głębokość dołka (im głębszy, tym trudniej wyjechać)

  // Który kawałek drogi jest w tym miejscu?
  function tileAt(x: number, z: number) {
    const c = Math.round(x / TILE + Math.floor(COLS / 2))
    const r = Math.round(z / TILE + (ROWS - 1))
    if (!isRoad(r, c)) return null
    // forward = droga biegnie do przodu (wtedy "w poprzek" znaczy w lewo/prawo)
    return {
      r,
      c,
      type: map[r][c],
      cx: tileX(c),
      cz: tileZ(r),
      forward: isRoad(r - 1, c) || isRoad(r + 1, c),
    }
  }

  // Wysokość terenu (bez dziur). Pochyły teren jest wysoko z lewej, nisko z prawej,
  // a na początku i końcu kawałka drogi jest płasko — żeby nie było schodka.
  function surfaceAt(x: number, z: number) {
    const t = tileAt(x, z)
    if (t && t.type === 'D') {
      // Dołek: miska w ziemi — kulka zjeżdża do środka i trudno z niej wyjechać
      const d = Math.hypot(x - t.cx, z - t.cz)
      return d < DIP_R ? -DIP_DEPTH * (1 - (d / DIP_R) ** 2) : 0
    }
    if (!t || !'RU'.includes(t.type)) return 0
    const across = t.forward ? x - t.cx : z - t.cz
    const along = t.forward ? z - t.cz : x - t.cx
    const u = MathUtils.clamp(across / TILE + 0.5, 0, 1)
    const v = MathUtils.clamp(along / TILE + 0.5, 0, 1)
    return SLOPE_H * Math.sin(Math.PI * v) * (1 - u)
  }

  // Czy w tym miejscu jest dziura?
  function inHole(x: number, z: number) {
    const t = tileAt(x, z)
    if (!t || !'OU'.includes(t.type)) return false
    // O = dziura na środku, U = dziura po niskiej stronie pochyłego terenu
    const shift = t.type === 'U' ? 0.28 * TILE : 0
    const hx = t.forward ? t.cx + shift : t.cx
    const hz = t.forward ? t.cz : t.cz + shift
    return Math.hypot(x - hx, z - hz) < HOLE_R
  }

  return { ROWS, COLS, tileX, tileZ, isRoad, inHole, surfaceAt }
}
