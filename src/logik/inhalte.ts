// Lädt alle JSON-Dateien aus /content. Neue Kapitel werden automatisch gefunden.
import type { Abschlusstest, BuchInfo, Eigenname, Figur, GrammatikEintrag, Kapitel } from '../typen/inhalt'
import { baueLexikon } from './lexikon'

const dateien = import.meta.glob('../../content/**/*.json', { eager: true, import: 'default' }) as Record<string, unknown>

function datei<T>(endung: string): T {
  const key = Object.keys(dateien).find((k) => k.endsWith(endung))
  if (!key) throw new Error(`Inhaltsdatei fehlt: ${endung}`)
  return dateien[key] as T
}

export const buecher: BuchInfo[] = datei<BuchInfo[]>('/content/buecher.json')
export const figuren: Figur[] = datei<Figur[]>('/content/figuren.json')
export const eigennamen: Eigenname[] = datei<Eigenname[]>('/content/eigennamen.json')
export const grammatikListe: GrammatikEintrag[] = datei<GrammatikEintrag[]>('/content/grammatik.json')

const kapitelListe: Kapitel[] = Object.entries(dateien)
  .filter(([k]) => /\/buch\d+\/kapitel\d+\.json$/.test(k))
  .map(([, v]) => v as Kapitel)
  .sort((a, b) => a.buch - b.buch || a.nummer - b.nummer)

export const alleKapitel = kapitelListe

export function kapitelVonBuch(buch: number): Kapitel[] {
  return kapitelListe.filter((k) => k.buch === buch)
}

export function findeKapitel(buch: number, nummer: number): Kapitel | undefined {
  return kapitelListe.find((k) => k.buch === buch && k.nummer === nummer)
}

export function kapitelNachId(id: string): Kapitel | undefined {
  return kapitelListe.find((k) => k.id === id)
}

const tests: Abschlusstest[] = Object.entries(dateien)
  .filter(([k]) => /\/buch\d+\/abschlusstest\.json$/.test(k))
  .map(([, v]) => v as Abschlusstest)

export function testVonBuch(buch: number): Abschlusstest | undefined {
  return tests.find((t) => t.buch === buch)
}

export function figur(id: string): Figur | undefined {
  return figuren.find((f) => f.id === id)
}

/** Wörterbuch aus allen Kapiteln – für das Antippen von Wörtern. */
export const lexikon = baueLexikon(kapitelListe, eigennamen)
