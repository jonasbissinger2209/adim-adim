// Fortschritt wird lokal im Browser gespeichert (localStorage) – kein Login nötig.
import { useSyncExternalStore } from 'react'
import type { Kapitel } from '../typen/inhalt'
import { bewerte, heute, neueKarte, plusTage, type Bewertung, type Karte } from './srs'
import { klein } from './text'

export type SchrittId = 'einstieg' | 'lesen' | 'hoeren' | 'grammatik' | 'quiz' | 'gespraech'

export interface KapitelStand {
  schritte: SchrittId[]
  quizBest?: number // 0–1
  dialogFertig?: boolean
  erzwungen?: boolean // vorzeitig geöffnet
}

export interface TestStand {
  best: number
  bereiche: Record<string, number>
  bestanden: boolean
  datum: string
}

export interface Spielstand {
  version: 1
  kapitel: Record<string, KapitelStand>
  tests: Record<string, TestStand>
  karten: Record<string, Karte>
  aktiveTage: string[]
  einstellungen: { langsam: boolean; uebersetzungImmer: boolean }
}

const SCHLUESSEL = 'adim-adim-fortschritt-v1'

const leer = (): Spielstand => ({
  version: 1,
  kapitel: {},
  tests: {},
  karten: {},
  aktiveTage: [],
  einstellungen: { langsam: false, uebersetzungImmer: false },
})

export let speicherVerfuegbar = true

function lade(): Spielstand {
  try {
    const roh = window.localStorage.getItem(SCHLUESSEL)
    if (!roh) return leer()
    return { ...leer(), ...JSON.parse(roh) }
  } catch {
    speicherVerfuegbar = false
    return leer()
  }
}

let zustand: Spielstand = lade()
const hoerer = new Set<() => void>()

function abonniere(f: () => void) {
  hoerer.add(f)
  return () => hoerer.delete(f)
}

export function useSpielstand(): Spielstand {
  return useSyncExternalStore(abonniere, () => zustand)
}

export function spielstand(): Spielstand {
  return zustand
}

function aendere(f: (s: Spielstand) => void) {
  const neu = structuredClone(zustand)
  f(neu)
  zustand = neu
  try {
    window.localStorage.setItem(SCHLUESSEL, JSON.stringify(zustand))
  } catch {
    speicherVerfuegbar = false
  }
  hoerer.forEach((h) => h())
}

function notiereTag(s: Spielstand) {
  const h = heute()
  if (!s.aktiveTage.includes(h)) s.aktiveTage.push(h)
}

function stand(s: Spielstand, id: string): KapitelStand {
  return (s.kapitel[id] ??= { schritte: [] })
}

export function markiereSchritt(kapitelId: string, schritt: SchrittId) {
  aendere((s) => {
    const k = stand(s, kapitelId)
    if (!k.schritte.includes(schritt)) k.schritte.push(schritt)
    notiereTag(s)
  })
}

/** Alle neuen Wörter eines gelesenen Kapitels kommen in den Vokabeltrainer. */
export function uebernimmWoerter(kapitel: Kapitel) {
  aendere((s) => {
    for (const w of kapitel.neueWoerter) {
      const id = klein(w.lemma)
      if (!s.karten[id]) s.karten[id] = neueKarte(id, kapitel.id)
    }
  })
}

export function speichereQuiz(kapitelId: string, anteil: number) {
  aendere((s) => {
    const k = stand(s, kapitelId)
    k.quizBest = Math.max(k.quizBest ?? 0, anteil)
    if (!k.schritte.includes('quiz')) k.schritte.push('quiz')
    notiereTag(s)
  })
}

export function speichereDialog(kapitelId: string) {
  aendere((s) => {
    const k = stand(s, kapitelId)
    k.dialogFertig = true
    if (!k.schritte.includes('gespraech')) k.schritte.push('gespraech')
    notiereTag(s)
  })
}

export function erzwingeKapitel(kapitelId: string) {
  aendere((s) => {
    stand(s, kapitelId).erzwungen = true
  })
}

export function speichereTest(buch: number, ergebnis: Omit<TestStand, 'datum'>) {
  aendere((s) => {
    const alt = s.tests[buch]
    if (!alt || ergebnis.best >= alt.best || (ergebnis.bestanden && !alt.bestanden)) {
      s.tests[buch] = { ...ergebnis, bestanden: ergebnis.bestanden || !!alt?.bestanden, datum: heute() }
    }
    notiereTag(s)
  })
}

export function bewerteKarte(id: string, b: Bewertung) {
  aendere((s) => {
    const k = s.karten[id]
    if (k) s.karten[id] = bewerte(k, b)
    notiereTag(s)
  })
}

export function setzeEinstellung<K extends keyof Spielstand['einstellungen']>(
  name: K,
  wert: Spielstand['einstellungen'][K],
) {
  aendere((s) => {
    s.einstellungen[name] = wert
  })
}

export function exportiere(): string {
  return JSON.stringify(zustand, null, 2)
}

export function importiere(text: string): boolean {
  try {
    const daten = JSON.parse(text)
    if (daten?.version !== 1 || typeof daten.kapitel !== 'object') return false
    aendere((s) => Object.assign(s, leer(), daten))
    return true
  } catch {
    return false
  }
}

export function setzeZurueck() {
  aendere((s) => Object.assign(s, leer()))
}

/** Lernserie: aufeinanderfolgende Tage mit Aktivität bis heute (oder gestern). */
export function lernserie(s: Spielstand): number {
  const tage = new Set(s.aktiveTage)
  let tag = heute()
  if (!tage.has(tag)) tag = plusTage(tag, -1)
  let n = 0
  while (tage.has(tag)) {
    n++
    tag = plusTage(tag, -1)
  }
  return n
}
