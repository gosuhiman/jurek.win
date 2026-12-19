import type { WorldInfo } from '../types.ts'
// Lista wszystkich swiatow. Zeby dodac nowy swiat: zrob plik obok (np. kopie pustynia.js)
// i dopisz go tutaj. Jesli ma "travelKey", sam pojawi sie w menu w domku.
//
// Co mozna wpisac w swiat:
//   name, title, emoji    - nazwa w kodzie, nazwa na ekranie i obrazek w menu
//   travelKey             - klawisz w domku, ktory tu przenosi (np. 'KeyA')
//   sky, ground, sign     - kolory nieba, ziemi i tabliczki na domku
//   monsters              - ile jakich potworow tu zyje, np. { normal: 5, big: 3 }
//   build(world: World)          - funkcja, ktora stawia rzeczy na mapie
//   water: true           - poza wyspami jest woda
//   returnHouse: false    - bez domku powrotnego do wioski
//   monstersReturn: false - pokonane potwory juz nie wracaja
//   turretsExpire: false  - wiezyczki nie znikaja same
//   arrivalMessage()      - napis po wejsciu do swiata
import wioska from './wioska.ts'
import pustynia from './pustynia.ts'
import morze from './morze.ts'
import dzungla from './dzungla.ts'
import swiatynia from './swiatynia.ts'
import boss from './boss.ts'

export const START_WORLD = 'wioska'

export const WORLDS: Record<string, WorldInfo> = {}
for (const info of [wioska, pustynia, morze, dzungla, swiatynia, boss]) WORLDS[info.name] = info
