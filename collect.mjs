import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { carryOver, combine, FILES, parseFile } from './build.mjs'

const run = promisify(execFile)
const [out = 'out', local] = process.argv.slice(2)
const sources = JSON.parse(readFileSync(new URL('sources.json', import.meta.url), 'utf8'))
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Belgrade' })
/** Меньше строк — файл обрезан или пуст. */
const LEAST = 1000

async function read(file) {
  const path = local ? `${local}/${file}.csv` : `${out}/${file}.csv`
  if (!local) await run('curl', ['-fsSL', '--compressed', '--retry', '2', '--max-time', '280', '-o', path, sources[file]])
  const result = parseFile(file, readFileSync(path, 'utf8'))
  if (result.goods.length < LEAST) throw new Error(`${file}: всего ${result.goods.length} товаров`)
  return result
}

mkdirSync(out, { recursive: true })
const files = {}
const failed = []
await Promise.all(FILES.map(async (file) => {
  try { files[file] = await read(file) } catch (error) { failed.push(file); console.log(`::warning::${file}: ${String(error.message).split('\n')[0].slice(0, 200)}`) }
}))
if (Object.keys(files).length === 0) throw new Error('Ни одна сеть не ответила')
const deals = combine(Object.fromEntries(FILES.filter((f) => files[f]).map((f) => [f, files[f]])), today, new Date().toISOString())
if (failed.length && existsSync('previous.json')) {
  try { carryOver(JSON.parse(readFileSync('previous.json', 'utf8')), deals, failed) } catch (error) { console.log(`::warning::прошлая сборка: ${error.message}`) }
}
writeFileSync(`${out}/deals.json`, JSON.stringify(deals))
for (const f of FILES) console.log(f, files[f]?.goods.length ?? 'нет', deals.days[f] ?? '')
console.log('товаров', deals.items.length)
