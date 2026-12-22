import { describe, it, expect } from 'vitest'
import { detectIntent } from '../src/services/chat'

describe('detectIntent', () => {
  it('matches small talk and commands', () => {
    expect(detectIntent('¡Hola Pepper!').intent).toBe('greet')
    expect(detectIntent('¿Quién eres?').intent).toBe('who')
    expect(detectIntent('Who are you?').intent).toBe('who')
    expect(detectIntent('dame las noticias').intent).toBe('news')
  })
  it('extracts the character to search', () => {
    expect(detectIntent('¿Quién es Lobezno?')).toEqual({ intent: 'search', query: 'Wolverine' })
    expect(detectIntent('háblame de Thor')).toEqual({ intent: 'search', query: 'thor' })
    expect(detectIntent('Hulk')).toEqual({ intent: 'search', query: 'hulk' })
  })
  it('gives up on long unknown sentences', () => {
    expect(detectIntent('ayer comí una paella muy buena').intent).toBe('unknown')
  })
})
