// ---------- POZIOMY GRY ----------
// Każdy poziom to rysunek toru z góry. Jedziesz od S (start, na dole) do F (meta, na górze).
//   #  = droga
//   S  = start
//   F  = meta
//   L  = zwykły laser (co 5 sekund, da się go przeskoczyć spacją)
//   H  = WYSOKI laser (świeci cały czas, nie da się go przeskoczyć!)
//   P  = klapka — wjedź na nią, a wysokie lasery przed tobą zgasną
//   V  = lawa! (jak wjedziesz, wracasz na start)
//   R  = pochyły teren (spycha kulkę w bok)
//   O  = dziura na środku drogi (wpadniesz — wracasz na start)
//   U  = pochyły teren z dziurą (spycha kulkę prosto do dziury!)
//   D  = dołek (kulka się w nim zaklinowuje — trzeba mocno nacisnąć albo podskoczyć)
//   .  = nic (szara plansza)
// Żeby zmienić tor albo dodać nowy poziom, wystarczy zmienić te rysunki!

export const LEVELS = [
  // Poziom 1
  [
    '....F....',
    '....#....',
    '..#####..',
    '..D...#..',
    '..L...#..',
    '..#...L..',
    '..#####..',
    '....L....',
    '....##...',
    '.....R...',
    '.....L...',
    '...###...',
    '...#V....',
    '...##....',
    '....O....',
    '.#######.',
    '.#.....#.',
    '.L.....L.',
    '.#.....L.',
    '.###S###.',
  ],

  // Poziom 2 — więcej laserów, więcej lawy, klapki, górki i dziury
  [
    '.......F...',
    '.......D...',
    '.......H...',
    '......P#...',
    '.......L...',
    '.....#####.',
    '....V#...#V',
    '.....O...R.',
    '.....L...L.',
    '.....#####.',
    '.......L...',
    '...#####V..',
    '...R.......',
    '...H.......',
    '...#P......',
    '...U.......',
    '..V###.....',
    '.....L.....',
    '.....O.....',
    '.....S.....',
  ],

  // Poziom 3 — jeszcze trudniej!
  [
    '...F.......',
    '...O.......',
    '...H.......',
    '...#P......',
    '...L.......',
    '..V#####...',
    '.......L...',
    '.......U...',
    '.......L...',
    '.......H...',
    '......P#...',
    '...#####V..',
    '...U.......',
    '...L.......',
    '...H.......',
    '...#P......',
    '...##D##V..',
    '.......L...',
    '.......R...',
    '..V####S...',
  ],

  // Poziom 4 — DEZINTEGRACJA! Duszki z góry strzelają w ciebie przez cały poziom!
  [
    '.......F...',
    '.......O...',
    '.......L...',
    '...#####V..',
    '...#.......',
    '...H.......',
    '...#P......',
    '...D.......',
    '..V#####...',
    '.......#...',
    '.....#####.',
    '.....L...U.',
    '.....R...L.',
    '.....#####.',
    '.......#...',
    '...#####V..',
    '...L.......',
    '...#.......',
    '...##O##...',
    '.......L...',
    '.......#...',
    '.......S...',
  ],

  // Poziom 5 — DEZINTEGRACJA + 10 wysokich laserów z klapkami + 20 zwykłych laserów!
  [
    '.......F...',
    '.......#...',
    '.......L...',
    '.......H...',
    '......P#...',
    '.......L...',
    '...#####V..',
    '...L.......',
    '...H.......',
    '...#P......',
    '...L.......',
    '...##O##...',
    '.......L...',
    '.......H...',
    '.......#P..',
    '.......L...',
    '...##D##...',
    '...L.......',
    '...H.......',
    '..P#.......',
    '...L.......',
    '..V#####...',
    '.......L...',
    '.......H...',
    '......P#...',
    '.......L...',
    '...##R##...',
    '...L.......',
    '...H.......',
    '...#P......',
    '...L.......',
    '...##O##...',
    '.......L...',
    '.......H...',
    '.......#P..',
    '.......L...',
    '...#####V..',
    '...L.......',
    '...H.......',
    '..P#.......',
    '...L.......',
    '...##D##...',
    '.......L...',
    '.......H...',
    '......P#...',
    '.......L...',
    '...#####...',
    '...L.......',
    '...H.......',
    '...#P......',
    '...L.......',
    '...#.......',
    '...S.......',
  ],

  // Poziom 6 — BOSS! 👑 Najpierw tor, a na końcu wielka arena.
  // Boss leci za tobą i pali drogę — jedź do przodu! Zbieraj duszki i strzelaj rakietami (B)!
  [
    '.#########.',
    '.#########.',
    '.##O###O##.',
    '.#########.',
    '.####V####.',
    '.#########.',
    '.#########.',
    '.......#...',
    '.......L...',
    '.......#...',
    '...#####V..',
    '...L.......',
    '...O.......',
    '...L.......',
    '...##D##...',
    '.......L...',
    '.......R...',
    '.......L...',
    '..V#####...',
    '...L.......',
    '...#.......',
    '...S.......',
  ],
]

// Na tych poziomach jest BOSS
export const BOSS_LEVELS = [6]

// Na tych poziomach cały czas jest DEZINTEGRACJA (duszki z góry strzelają laserami)
export const DISINTEGRATION_LEVELS = [4, 5, 6]

// Ile duszków trzeba zebrać na danym poziomie (jeśli poziomu tu nie ma — 10)
export const GHOSTS_NEEDED: Record<number, number> = { 4: 0, 5: 5, 6: 0 }

// Na który poziom wracasz, jak złapią cię duszki z dezintegracji (jeśli poziomu tu nie ma — na poziom 1)
export const CAUGHT_GO_BACK_TO: Record<number, number> = { 5: 3, 6: 6 }
