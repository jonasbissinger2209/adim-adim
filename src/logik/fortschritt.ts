// Regeln für Freischaltung und Fortschritt.
import type { Kapitel } from '../typen/inhalt'
import { buecher, kapitelVonBuch, testVonBuch } from './inhalte'
import type { Spielstand } from './speicher'

export const SCHRITTE = [
  { id: 'einstieg', titel: 'Einstieg', symbol: '🎬' },
  { id: 'lesen', titel: 'Lesen', symbol: '📖' },
  { id: 'hoeren', titel: 'Hören', symbol: '🎧' },
  { id: 'grammatik', titel: 'Grammatik', symbol: '🧩' },
  { id: 'quiz', titel: 'Quiz', symbol: '✏️' },
  { id: 'gespraech', titel: 'Gespräch', symbol: '💬' },
] as const

export const kapitelAbgeschlossen = (s: Spielstand, k: Kapitel) => s.kapitel[k.id]?.quizBest !== undefined

export function sterne(s: Spielstand, k: Kapitel): number {
  const q = s.kapitel[k.id]?.quizBest
  if (q === undefined) return 0
  let n = q >= 0.9 ? 3 : q >= 0.7 ? 2 : 1
  if (!s.kapitel[k.id]?.dialogFertig) n = Math.min(n, 2)
  return n
}

export function buchFreigeschaltet(s: Spielstand, buch: number): boolean {
  if (buch === 1) return true
  // Ein vorläufiger Probetest schaltet das nächste Buch noch nicht frei
  return !!s.tests[buch - 1]?.bestanden && !testVonBuch(buch - 1)?.vorlaeufig
}

export function kapitelFreigeschaltet(s: Spielstand, k: Kapitel): boolean {
  if (!buchFreigeschaltet(s, k.buch)) return false
  if (k.nummer === 1 || s.kapitel[k.id]?.erzwungen) return true
  const liste = kapitelVonBuch(k.buch)
  const vorher = liste[liste.findIndex((x) => x.id === k.id) - 1]
  return !vorher || kapitelAbgeschlossen(s, vorher)
}

export function buchFortschritt(s: Spielstand, buch: number): { fertig: number; geplant: number; vorhanden: number } {
  const info = buecher.find((b) => b.nummer === buch)
  const liste = kapitelVonBuch(buch)
  return {
    fertig: liste.filter((k) => kapitelAbgeschlossen(s, k)).length,
    vorhanden: liste.length,
    geplant: info?.kapitelGeplant ?? liste.length,
  }
}

export function testFreigeschaltet(s: Spielstand, buch: number): boolean {
  const liste = kapitelVonBuch(buch)
  return !!testVonBuch(buch) && liste.length > 0 && liste.every((k) => kapitelAbgeschlossen(s, k))
}

/** Das Kapitel, mit dem man weitermachen sollte. */
export function naechstesKapitel(s: Spielstand): Kapitel | undefined {
  for (const b of buecher) {
    if (!buchFreigeschaltet(s, b.nummer)) break
    const offen = kapitelVonBuch(b.nummer).find((k) => !kapitelAbgeschlossen(s, k))
    if (offen) return offen
  }
  return undefined
}
