/** Имена приводятся к одному виду и здесь, и в приложении: по ним товар из чека находится в файле сети. */
const LETTERS = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'dj', е: 'e', ё: 'e', ж: 'z', з: 'z', и: 'i', й: 'j', ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm',
  н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r', с: 's', т: 't', ћ: 'c', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'c', џ: 'dz', ш: 's', đ: 'dj',
}
export const latin = (text) => [...text.normalize('NFC').toLowerCase()].map((c) => LETTERS[c] ?? c).join('').normalize('NFD').replace(/\p{M}/gu, '')

/** «BABY SPANAC 125G MINUTE KOM», «Jabuka Ajdared/KG», «Twix/KOM/1800009» — без единицы и кода в конце. */
const TAIL = /[\s/]*[[(]?(?<![a-z\d])(?:kom|kg|kgr|pak)[\])]?\s*(?:\/\d+)?\s*$/
export const nameKey = (name) => latin(name).replace(TAIL, '').replace(/[^a-z0-9%]/g, '')
