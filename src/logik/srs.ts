// Wiederholungsplan für den Vokabeltrainer (Prinzip „Lernkartei“ mit 7 Fächern).
export const ABSTAENDE_TAGE = [0, 1, 3, 7, 14, 30, 90]

export type Bewertung = 'nicht' | 'unsicher' | 'gewusst'

export interface Karte {
  id: string // Grundform (klein geschrieben)
  kapitelId: string
  fach: number // 0–6
  faellig: string // JJJJ-MM-TT
  richtig: number
  falsch: number
  zuletzt?: string
}

export function heute(d = new Date()): string {
  const j = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const t = String(d.getDate()).padStart(2, '0')
  return `${j}-${m}-${t}`
}

export function plusTage(datum: string, tage: number): string {
  const [j, m, t] = datum.split('-').map(Number)
  return heute(new Date(j, m - 1, t + tage))
}

export function neueKarte(id: string, kapitelId: string): Karte {
  return { id, kapitelId, fach: 0, faellig: heute(), richtig: 0, falsch: 0 }
}

export function bewerte(k: Karte, b: Bewertung): Karte {
  const h = heute()
  if (b === 'nicht') return { ...k, fach: 0, faellig: h, falsch: k.falsch + 1, zuletzt: h }
  if (b === 'unsicher') {
    const fach = Math.max(1, Math.min(k.fach, 2))
    return { ...k, fach, faellig: plusTage(h, 1), zuletzt: h }
  }
  const fach = Math.min(k.fach + 1, ABSTAENDE_TAGE.length - 1)
  return { ...k, fach, faellig: plusTage(h, ABSTAENDE_TAGE[fach]), richtig: k.richtig + 1, zuletzt: h }
}

export const istFaellig = (k: Karte) => k.faellig <= heute()

export function stufe(k: Karte | undefined): 'neu' | 'lernend' | 'sicher' {
  if (!k || k.richtig === 0) return 'neu'
  return k.fach >= 3 ? 'sicher' : 'lernend'
}
