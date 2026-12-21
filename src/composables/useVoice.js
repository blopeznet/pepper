/**
 * Browser speech APIs.
 * - useVoiceInput(): speech -> text (SpeechRecognition). `error` holds an i18n key. Language toggles EN/ES.
 * - useSpeak(): text -> speech (speechSynthesis), chunked by sentence.
 * Both degrade gracefully: `supported` is false where the API is missing (e.g. Firefox).
 */
import { ref, onBeforeUnmount } from 'vue'

const LANG_KEY = 'pepper-voice-lang'
const LANGS = ['en-US', 'es-ES']

const recognitionCtor = () =>
  typeof window === 'undefined' ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null

// values are i18n keys, translated by the component that shows them
const ERRORS = {
  'not-allowed': 'voice.err.notAllowed',
  'service-not-allowed': 'voice.err.serviceNotAllowed',
  'no-speech': 'voice.err.noSpeech',
  'audio-capture': 'voice.err.audioCapture',
  network: 'voice.err.network'
}

/** Speech -> text (Web Speech API). Names in the wiki are English, so EN is the default language. */
export function useVoiceInput() {
  const supported = Boolean(recognitionCtor())
  const listening = ref(false)
  const transcript = ref('')
  const error = ref('')
  const lang = ref(localStorage.getItem(LANG_KEY) || LANGS[0])
  let rec

  function stop() {
    try {
      rec?.stop()
    } catch {}
  }

  function start(onFinal) {
    const Ctor = recognitionCtor()
    if (!Ctor) return
    stop()
    rec = new Ctor()
    rec.lang = lang.value
    rec.interimResults = true
    rec.continuous = false
    rec.maxAlternatives = 1
    rec.onstart = () => {
      listening.value = true
      error.value = ''
      transcript.value = ''
    }
    rec.onresult = (e) => {
      let t = ''
      for (const r of e.results) t += r[0].transcript
      transcript.value = t
      if (e.results[e.results.length - 1].isFinal) onFinal?.(t.trim())
    }
    rec.onerror = (e) => {
      if (e.error !== 'aborted') error.value = ERRORS[e.error] || 'voice.err.other'
    }
    rec.onend = () => (listening.value = false)
    rec.start()
  }

  function toggleLang() {
    lang.value = LANGS[(LANGS.indexOf(lang.value) + 1) % LANGS.length]
    localStorage.setItem(LANG_KEY, lang.value)
  }

  onBeforeUnmount(stop)
  return { supported, listening, transcript, error, lang, start, stop, toggleLang }
}

/** Text -> speech, chunked by sentence (Chrome cuts long utterances). */
export function useSpeak() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const speaking = ref(false)

  function cancel() {
    if (!supported) return
    speechSynthesis.cancel()
    speaking.value = false
  }

  function speak(text, lang = 'en-US') {
    if (!supported || !text) return
    cancel()
    const chunks = text.match(/[^.!?]+[.!?]*/g)?.map((c) => c.trim()).filter(Boolean) || [text]
    speaking.value = true
    chunks.forEach((c, i) => {
      const u = new SpeechSynthesisUtterance(c)
      u.lang = lang
      u.rate = 1
      if (i === chunks.length - 1) u.onend = () => (speaking.value = false)
      u.onerror = () => (speaking.value = false)
      speechSynthesis.speak(u)
    })
  }

  const toggle = (text, lang) => (speaking.value ? cancel() : speak(text, lang))
  onBeforeUnmount(cancel)
  return { supported, speaking, toggle, cancel }
}
