export const levels = [
  { name: 'Ziemia', sale: 'ziemię', price: 5, durability: 1, toll: 20, rock: 0xab592b, ore: 0x743214 },
  { name: 'Kamień', sale: 'kamień', price: 10, durability: 4, toll: 50, rock: 0x707c95, ore: 0x98aaca },
  { name: 'Miedź', sale: 'miedź', price: 15, durability: 7, toll: 100, rock: 0x924531, ore: 0xf1803a },
  { name: 'Żelazo', sale: 'żelazo', price: 20, durability: 10, toll: 160, rock: 0x42495c, ore: 0xc0ced9 },
  { name: 'Kwarc', sale: 'kwarc', price: 30, durability: 13, toll: 250, rock: 0xadbccc, ore: 0xf6edff },
  { name: 'Fluoryt', sale: 'fluoryt', price: 40, durability: 16, toll: 350, rock: 0x8755c8, ore: 0xac79ff },
  { name: 'Piryt', sale: 'piryt', price: 55, durability: 19, toll: 500, rock: 0xb99c40, ore: 0xffda48 },
  { name: 'Malachit', sale: 'malachit', price: 70, durability: 22, toll: 700, rock: 0x13956e, ore: 0x14ff99 },
  { name: 'Granat', sale: 'granat', price: 90, durability: 25, toll: 950, rock: 0x941b4e, ore: 0xfa2159 },
  { name: 'Ametyst', sale: 'ametyst', price: 120, durability: 28, toll: 1300, rock: 0x893ec4, ore: 0xce65ff },
  { name: 'Srebro', sale: 'srebro', price: 160, durability: 31, toll: 1800, rock: 0x939eae, ore: 0xedf4ff },
  { name: 'Turkus', sale: 'turkus', price: 210, durability: 34, toll: 2500, rock: 0x10bcb9, ore: 0x22ffee },
  { name: 'Topaz', sale: 'topaz', price: 270, durability: 37, toll: 3400, rock: 0xff922b, ore: 0xffae25 },
  { name: 'Opal', sale: 'opal', price: 350, durability: 40, toll: 4600, rock: 0xee84b7, ore: 0xffaddc },
  { name: 'Szafir', sale: 'szafir', price: 450, durability: 43, toll: 6200, rock: 0x224dd8, ore: 0x347aff },
  { name: 'Rubin', sale: 'rubin', price: 600, durability: 46, toll: 8500, rock: 0xd9214d, ore: 0xff1737 },
  {
    name: 'Szmaragd',
    sale: 'szmaragd',
    price: 800,
    durability: 49,
    toll: 11500,
    rock: 0x00a76a,
    ore: 0x03ff84,
  },
  {
    name: 'Platyna',
    sale: 'platynę',
    price: 1100,
    durability: 52,
    toll: 16000,
    rock: 0x9db6c6,
    ore: 0xcdf0ff,
  },
  { name: 'Złoto', sale: 'złoto', price: 1800, durability: 55, toll: 22000, rock: 0xfbb900, ore: 0xffcf18 },
  { name: 'Diament', sale: 'diament', price: 2000, durability: 58, rock: 0x31d8ff, ore: 0x6affff },
]

// Twenty underground regions with ten mineral varieties each.
const regions = [
  'Mgły',
  'Iskier',
  'Mrozu',
  'Wichru',
  'Gromu',
  'Głębin',
  'Cienia',
  'Świtu',
  'Słońca',
  'Księżyca',
  'Burzy',
  'Lawy',
  'Smoków',
  'Tęczy',
  'Gwiazd',
  'Komet',
  'Czasu',
  'Galaktyki',
  'Nieskończoności',
  'Wieczności',
]
const gems = ['Agat', 'Jaspis', 'Cytryn', 'Beryl', 'Spinel', 'Opal', 'Szafir', 'Rubin', 'Złoto', 'Diament']
const colors = [
  0x79ead6, 0xf68658, 0xffcd39, 0x51ec8c, 0xec6afa, 0xffabd8, 0x448cff, 0xff2542, 0xffc900, 0x91ffff,
]
export const expansionStart = levels.length
export const priceFactor = 100
regions.forEach((region, r) => {
  gems.forEach((gem, i) => {
    const n = r * gems.length + i
    const name = gem + ' ' + region
    levels[levels.length - 1].toll = priceFactor * (22000 + 2500 * n + 500 * n ** 2)
    levels.push({
      name,
      sale: name,
      price: priceFactor * (2000 + 100 * n),
      durability: 61 + 3 * n,
      rock: colors[(i + r) % colors.length],
      ore: colors[i],
    })
  })
})
