import { nameKey } from './names.mjs'
import { stapleOf } from './staples.mjs'

/** Вывески, как их знает приложение. Интернет-магазины и франшизы, где цены другие, не берём. */
const FORMATS = {
  maxi: (f) => ({ 'Maxi': 'Maxi', 'Mega Maxi': 'Mega Maxi', 'Shop and Go': 'Shop&Go' })[f],
  idea: (f) => ({ IDEA: 'Idea', RODA: 'Roda', MERCATOR: 'Mercator' })[f],
  lidl: () => 'Lidl', univerexport: () => 'Univerexport', gomex: () => 'Gomex', vero: () => 'Super Vero', plus: () => 'Cash & Carry Plus', dm: () => 'dm',
}
export const FILES = Object.keys(FORMATS)

function parseLine(line) {
  if (!line.includes('"')) return line.split(';')
  const cells = ['']
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === '"' && quoted && line[i + 1] === '"') { cells[cells.length - 1] += '"'; i++ }
    // Кавычка внутри слова — часть названия, а не обрамление.
    else if (c === '"' && (quoted || cells.at(-1) === '')) quoted = !quoted
    else if (c === ';' && !quoted) cells.push('')
    else cells[cells.length - 1] += c
  }
  return quoted ? line.split(';') : cells
}

const price = (text) => { const n = Math.round(Number(text.replace(/\s/g, '').replace(',', '.')) * 100); return Number.isSafeInteger(n) && n > 0 ? n : 0 }
export function day(text) {
  const m = /^(\d{1,2})[-./](\d{1,2})[-./](\d{4})/.exec(text.trim())
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''
}

/** Единый штрихкод для всех сетей. Пусто — внутренний код магазина: в другой сети под ним другой товар. */
export function globalCode(text) {
  if (!/^\d{8,14}$/.test(text)) return ''
  const code = text.replace(/^0+/, '').padStart(13, '0')
  if (code.length !== 13 || /^(2|02|04)/.test(code) || /^00000[02]/.test(code)) return ''
  const sum = [...code].reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0)
  return sum % 10 === 0 ? code : ''
}

const HEAD = ['kategorija', 'nazivkategorije', 'nazivproizvoda', 'robnamarka', 'barkod']

/** Действующие цены одной сети. */
export function parseFile(file, text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  const head = parseLine(lines[0]).map(nameKey)
  if (!HEAD.every((h, i) => head[i]?.startsWith(h)) || head.length < 15) throw new Error(`${file}: незнакомый формат`)
  const goods = new Map()
  let latest = ''
  for (const line of lines.slice(1)) {
    const c = parseLine(line)
    if (c.length < 15 || !/^VA/i.test(c[14].trim())) continue
    const store = FORMATS[file](c[6].trim())
    const regular = price(c[8])
    const name = c[2].replace(/\s+/g, ' ').trim()
    if (!store || !regular || !name) continue
    if (day(c[7]) > latest) latest = day(c[7])
    const cut = price(c[10])
    const sale = cut && cut < regular ? cut : 0
    const id = `${c[4].trim()}|${name}`
    let item = goods.get(id)
    if (!item) goods.set(id, (item = { code: globalCode(c[4].trim()), raw: c[4].trim(), name, key: nameKey(name), unit: /^kgr?$/i.test(c[5].trim()) ? 'k' : '', category: String(Number(c[0])), prices: new Map() }))
    const offer = { regular, sale, from: sale ? day(c[11]) : '', until: sale ? day(c[12]) : '' }
    const old = item.prices.get(store)
    // Внутри одной вывески цены бывают разные: обещаем только ту, что есть везде.
    if (!old || (offer.sale || offer.regular) > (old.sale || old.regular)) item.prices.set(store, offer)
  }
  return { day: latest, goods: [...goods.values()] }
}

/** Сколько знаков названия нужно, чтобы не спутать товар с другим из полного каталога сети. */
export function uniqueLengths(keys) {
  const sorted = [...new Set(keys)].sort()
  const common = (a, b = '') => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i }
  return new Map(sorted.map((k, i) => [k, Math.max(common(k, sorted[i - 1]), common(k, sorted[i + 1])) + 1]))
}

/**
 * Каждый товар: [основа корзины, по сетям: [файл, название, длина, единица, цены: [вывеска, обычная, со скидкой, с, до]]].
 * Публикуем товары, на которые есть скидка хотя бы в одной сети, зато с ценами во всех.
 */
export function combine(files, today, made) {
  const stores = []
  const storeAt = (name) => { const i = stores.indexOf(name); return i < 0 ? stores.push(name) - 1 : i }
  const groups = new Map()
  const days = {}
  for (const [file, { day: d, goods }] of Object.entries(files)) {
    days[file] = d
    const lengths = uniqueLengths(goods.map((g) => g.key))
    for (const g of goods) {
      const id = g.code || `${file}:${g.raw}:${g.key}`
      if (!groups.has(id)) groups.set(id, [])
      groups.get(id).push({ file, g, length: lengths.get(g.key) })
    }
  }
  const items = []
  for (const list of groups.values()) {
    if (!list.some(({ g }) => [...g.prices.values()].some((p) => p.sale && (!p.until || p.until >= today)))) continue
    const staple = stapleOf(list.map(({ g }) => g))
    items.push([staple, list.map(({ file, g, length }) => [
      FILES.indexOf(file), g.name, length, g.unit,
      [...g.prices].map(([store, p]) => (p.sale ? [storeAt(store), p.regular, p.sale, p.from, p.until] : [storeAt(store), p.regular])),
    ])])
  }
  return { v: 1, made, files: FILES, days, stores, items }
}

/** Данные сети из прошлой сборки: если её сайт сегодня не ответил, лучше вчерашние цены с датой, чем пустота. */
export function carryOver(old, fresh, failed) {
  for (const file of failed) {
    const at = old.files.indexOf(file)
    if (at < 0 || !old.days[file]) continue
    fresh.days[file] = old.days[file]
    const storeAt = (i) => { const name = old.stores[i]; const n = fresh.stores.indexOf(name); return n < 0 ? fresh.stores.push(name) - 1 : n }
    for (const [staple, list] of old.items) {
      const own = list.filter((l) => l[0] === at)
      if (own.length) fresh.items.push([staple, own.map(([, name, length, unit, prices]) => [fresh.files.indexOf(file), name, length, unit, prices.map(([s, ...rest]) => [storeAt(s), ...rest])])])
    }
  }
  return fresh
}
