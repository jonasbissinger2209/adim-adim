// Hilfsfunktionen für türkischen Text.
// Wichtig: Groß-/Kleinschreibung immer mit türkischer Regel (İ → i, I → ı).

export const klein = (s: string) => s.toLocaleLowerCase('tr-TR')
export const gross = (s: string) => s.toLocaleUpperCase('tr-TR')

export const normalisiereApostroph = (s: string) => s.replace(/[’‘`´]/g, "'")

/** Entfernt die türkischen Sonderzeichen (für großzügiges Vergleichen). */
export const ohneSonderzeichen = (s: string) =>
  klein(s)
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/[âà]/g, 'a')
    .replace(/[îì]/g, 'i')
    .replace(/[ûù]/g, 'u')

/** Form zum Vergleichen von Antworten: klein, ohne Satzzeichen, einfache Leerzeichen. */
export const vergleichsform = (s: string) =>
  klein(normalisiereApostroph(s))
    .replace(/[.,!?;:…„“”"«»()\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export const VOKALE = 'aeıioöuü'
export const HELLE_VOKALE = 'eiöü'

/** Letzter Vokal eines Wortes (für die Vokalharmonie). */
export function letzterVokal(wort: string): { vokal: string; index: number } | null {
  const w = klein(wort)
  for (let i = w.length - 1; i >= 0; i--) {
    if (VOKALE.includes(w[i])) return { vokal: w[i], index: i }
  }
  return null
}

export const istHell = (vokal: string) => HELLE_VOKALE.includes(vokal)

export function mische<T>(liste: T[]): T[] {
  const a = [...liste]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
