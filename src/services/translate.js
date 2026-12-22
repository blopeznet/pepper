// EN -> ES engines. Each returns `translateMany(texts) -> Promise<string[]>`.
const GOOGLE = 'https://translate.googleapis.com/translate_a/t?client=gtx&sl=en&tl=es'

export async function googleTranslate(texts) {
  const res = await fetch(GOOGLE, { method: 'POST', body: new URLSearchParams(texts.map((q) => ['q', q])) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const out = await res.json()
  if (!Array.isArray(out) || out.length !== texts.length) throw new Error('unexpected translation response')
  return out
}

export async function createTranslator() {
  const pair = { sourceLanguage: 'en', targetLanguage: 'es' }
  try {
    // only when already installed: downloading the model can stall for a long time
    if ((await self.Translator?.availability(pair)) === 'available') {
      const chrome = await self.Translator.create(pair)
      return async (texts) => {
        const out = []
        for (const text of texts) out.push(await chrome.translate(text))
        return out
      }
    }
  } catch {}
  return googleTranslate
}
