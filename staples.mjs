import { latin } from './names.mjs'

/** Обычная продуктовая корзина. Официальная категория не даёт спутать молоко с молочным шоколадом. */
const READY = 'hase|pljek|delikat|kids|bbq|cev|susen|polutk|pastet|virsl|sunk|kobas|parizer|salam|stapic|nuget|panir|pohov|grasak|jelo|supa|salat|crev|slajs|narez|dimlj|burger|cevap|suva|suvi|sendvic|namaz|cvarc|mast\\b|slanin|gulas|konzerv|sos|pljeskav|medalj|fritesi|pecen|corb|przen|naresk|prsut|kulen|budjol|pecenic|mrsav|barbec|ustip|cufte|rolat|cekin|kuvan|toast|tost|uzina|dzigeric|srca|zelud|vrat\\w* pil|ledj\\w* pil|kosti|papc|usi\\b|iznutr|leskovac|boranij|hot|omot|hrenov|poseb|punjen|rolov|povrc|kob\\b|cajn|karnex|carnex|rostilj|marin|raznj|poga|bekon|hladetin|zeleta|pihtij'
const FRUIT = 'voc|jagod|bresk|banan|visnj|borovn|malin|vanil|cokol|cok|kajsij|kivi|jabuk|kokos|ananas|mango|limun|kaf|lesnik|kakao'
const DRY = 'susen|suv|cips|sok|salat|tegl|kisel|marin|mix|pire|zamrz|kasic|sir|secen|rend|cist|ocis|zacin|paster|sterilis|kuvan'
const RULES = [
  ['milk', '1', /\bmleko\b/, `kisel|kondenz|evapor|zgusnut|prah|soj|badem|ovsen|ovs|pirin|napitak|puding|kozj|ovcj|protein|${FRUIT}|alpro|bez lakt`],
  ['yogurt', '1', /\bjogurt\b/, `napitak|soj|protein|zitar|kozj|ovcj|${FRUIT}|badem|pistac|malag|med\\b|medom|grck|voc|obrok|balans|kefir|zlatib`],
  ['eggs', '1', /\bjaj[ae]\b/, 'cok|prepel'],
  ['butter', '1', /\b(maslac|puter)\b/, 'kikirik|biljn|margarin|ghee|namz|namaz|10 ?g\\b'],
  ['cheese', '1', /\b(gaud\w*|edam\w*|trapist\w*|kackav\w*|mocarel\w*|mozzarel\w*|feta|beli sir|mladi sir|sir beli|sir mladi)\b/, 'biljn|vegan|namaz|topljen|krem|mamas'],
  ['bread', '5', /\b(hleb|tost|toast)\b/, 'brasn|mrvic|prezl|hrskav|gluten|pita|dvopek|kroket|testo|smes|brusket|smrz|luk|baget|zamrz'],
  ['chicken', '8', /\b(pile|pilec\w*|pilet\w*)\b/, READY],
  ['pork', '8', /\bsvinj\w*\b/, `${READY}|usit|mlev`],
  ['beef', '8', /\b(june\w*|govedj\w*|govedin\w*|telec\w*|teletin\w*)\b/, `${READY}|usit|mlev`],
  ['mince', '8', /\b(mleven\w*|usitnj\w*)\b.*\bmeso\b|\bmeso\b.*\b(mleven\w*|usitnj\w*)\b/, 'paprik|soj'],
  ['fish', '9', /\b(losos\w*|oslic\w*|skus\w*|pastrmk\w*|orad\w*|brancin\w*|pangas\w*|som\w?)\b/, 'pastet|namaz|ulj|sos|konzerv|panir|salat|dimlj|stapic|burger|mariniran|sm\\b|tomat|paradajz|slajs|carpac|povrc|balance|delam|grilov|riblj|izola|u ulju'],
  ['oil', '15', /\bulje\b/, 'kikirik|maslin|kokos|lan|susam|tikv|kukuruz|repic|palm|sprej|orah|avokad|grozd|konop|spray|bundev|masl|air|semen|crn'],
  ['olive', '15', /\bmaslinov\w*\b.*\bulje\b|\bulje\b.*\bmaslin\w*\b/, 'mesav|sprej|komin|pomace'],
  ['sugar', '12', /\bsecer\b/, 'vanil|prah|smedj|zut|trsc|zelir|stev|kokos|kock|kesic|zameni|eritrit|ksilit|braon|muskov|smed|sme|urmin|demer|domer|organ'],
  ['flour', '13', /\bbrasno\b/, 'ovsen|badem|kokos|heljd|kukuruz|razan|gluten|susam|spelt|leblebi|pirin|palent|soj|prez|organ|raz|graham'],
  ['rice', '17', /\b(pirinac|riza)\b/, 'mleko|jelo|gotov|instant|sos|pire|sa pov'],
  ['pasta', '14', /\b(testenin\w*|testo|spaget\w*|spaghet\w*|makaron\w*|penne|fusil\w*|rezanc\w*|farfal\w*|tagliatel\w*|taljatel\w*)\b/, 'sos|jelo|gotov|instant|supa|gluten|pica|pizz|lisnat|punjen|tortelin|njok|sociv|lasag|lazan|leblebij|grask'],
  ['coffee', '2', /\b(kafa|kafe)\b/, 'instant|insta|kaps|\\d ?u ?1|\\d ?in ?1|capp|kapuc|hladn|leden|zamen|latte|late|napitak|zrn|nes|pads|frap|soluble|secer|mlek|0 2\\d? ?l|ice|kps|crem|kapsul|espress|bezkof|bez kof|decaf'],
  ['water', '2', /\bvoda\b/, `tonik|vitamin|ukus|arom|limet|pomorandz|narandz|mint|kolag|protein|${FRUIT}|ener|cranb|kaktus|jab|relo|elektrol`],
  ['potato', '3', /\bkrompir\b/, `batat|slatk|${DRY}`],
  ['onion', '3', /\bluk\b/, `bel|mlad|prazi|vlasac|${DRY}`],
  ['carrot', '3', /\bsargarep\w*\b/, DRY],
  ['cabbage', '3', /\bkupus\b/, `kinesk|kelj|${DRY}`],
  ['tomato', '3', /\bparadajz\b/, DRY],
  ['cucumber', '3', /\bkrastav\w*\b/, DRY],
  ['pepper', '3', /\bpaprik\w*\b/, `tucan|mleven|ljut|feferon|${DRY}|maslin`],
  ['apple', '3', /\bjabuk\w*\b/, DRY],
  ['banana', '3', /\bbanan\w*\b/, DRY],
  ['orange', '3', /\bpomorandz\w*\b/, DRY],
  ['mandarin', '3', /\b(mandarin\w*|klementin\w*)\b/, DRY],
  ['lemon', '3', /\blimun\b/, `trav|${DRY}`],
].map(([id, category, yes, no]) => ({ id, category, yes, no: new RegExp(`\\b(?:${no})`) }))

const words = (name) => (latin(name).match(/[a-z]+|\d+/g) ?? []).join(' ')

/** Основа корзины по всем названиям товара сразу: одна сеть сокращает так, что инстантный кофе не отличить от молотого. */
export function stapleOf(list) {
  const names = list.map(({ category, name }) => ({ category, text: words(name) }))
  return RULES.find((r) => names.some((n) => n.category === r.category && r.yes.test(n.text)) && !names.some((n) => r.no.test(n.text)))?.id ?? ''
}
