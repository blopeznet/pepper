// Rule-based intent detection for the Pepper chat (ES + EN). No model, no network: just patterns.

const normalize = (s) =>
  s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[¿?¡!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim()

// wiki titles are English: map common Spanish names
const ALIASES = {
  'hombre arana': 'Spider-Man',
  spiderman: 'Spider-Man',
  ironman: 'Iron Man',
  'capitan america': 'Captain America',
  lobezno: 'Wolverine',
  'viuda negra': 'Black Widow',
  'pantera negra': 'Black Panther',
  'bruja escarlata': 'Scarlet Witch',
  'capitana marvel': 'Captain Marvel',
  'doctor extrano': 'Doctor Strange',
  'los vengadores': 'Avengers',
  vengadores: 'Avengers'
}

// order matters: first match wins
const INTENTS = [
  ['greet', /^(hola|buenas|buenos dias|hello|hi|hey)( pepper)?( que tal)?$/],
  ['howAreYou', /^(que tal|como estas|como te va|how are you)( pepper)?$/],
  ['who', /(quien eres|que eres|como te llamas|eres una? (ia|bot|robot)|who are you|what are you|your name)/],
  ['help', /^(ayuda|help)$|(que (puedes|sabes) hacer|what can you do)/],
  ['thanks', /^(muchas )?(gracias|thanks|thank you)( pepper)?$/],
  ['bye', /^(adios|chao|hasta luego|hasta pronto|bye|goodbye)( pepper)?$/],
  ['joke', /(chiste|joke)/],
  ['news', /(noticia|novedades|actualidad|\bnews\b)/],
  ['gallery', /(galeria|fotos|imagenes|gallery|photos|pictures)/]
]

const ASK = /^(?:(?:quien es|quienes son|que es|busca(?:me)?|hablame (?:de|sobre)|cuentame (?:de|sobre)|informacion (?:de|sobre)|info (?:de|sobre)|sabes algo (?:de|sobre)|who is|who are|what is|search(?: for)?|tell me about) )(.+)$/

/** -> { intent, query? }. Short unknown input is treated as a character name. */
export function detectIntent(text = '') {
  const s = normalize(text)
  if (!s) return { intent: 'unknown' }
  // "who are you" also looks like "who are <character>": identity wins
  if (/^(quien eres|que eres|who are you|what are you)( pepper)?$/.test(s)) return { intent: 'who' }
  const asked = s.match(ASK)?.[1]
  if (!asked) {
    const hit = INTENTS.find(([, re]) => re.test(s))
    if (hit) return { intent: hit[0] }
    if (s.split(' ').length > 4) return { intent: 'unknown' }
  }
  const name = (asked || s).replace(/^(el|la|the) /, '')
  return { intent: 'search', query: ALIASES[name] || ALIASES[asked || s] || name }
}
