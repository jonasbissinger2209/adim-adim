// Das Wörterbuch der App: Es wird aus allen Kapiteln zusammengesetzt.
// Wird von der App (Wort antippen) UND vom Prüfskript benutzt.

import type { Eigenname, Form, Kapitel, NeuesWort } from '../typen/inhalt'
import { klein, normalisiereApostroph } from './text'

export type Eintrag =
  | { art: 'form'; schluessel: string; form: Form; kapitelId: string }
  | { art: 'wort'; schluessel: string; wort: NeuesWort; kapitelId: string }
  | { art: 'name'; schluessel: string; name: Eigenname; endung?: string }
  | { art: 'unbekannt'; schluessel: string }

export interface Lexikon {
  eintraege: Map<string, Eintrag & { art: 'form' | 'wort' }>
  lemmata: Map<string, { wort: NeuesWort; kapitelId: string }>
  namen: Map<string, Eigenname>
  maxWoerter: number
}

export function baueLexikon(kapitel: Kapitel[], namen: Eigenname[]): Lexikon {
  const lex: Lexikon = { eintraege: new Map(), lemmata: new Map(), namen: new Map(), maxWoerter: 1 }
  for (const n of namen) lex.namen.set(klein(n.name), n)
  for (const k of kapitel) {
    for (const w of k.neueWoerter) {
      const s = klein(w.lemma)
      if (!lex.lemmata.has(s)) lex.lemmata.set(s, { wort: w, kapitelId: k.id })
      if (!lex.eintraege.has(s)) lex.eintraege.set(s, { art: 'wort', schluessel: s, wort: w, kapitelId: k.id })
      lex.maxWoerter = Math.max(lex.maxWoerter, s.split(' ').length)
    }
    for (const [schluessel, form] of Object.entries(k.formen ?? {})) {
      const s = klein(normalisiereApostroph(schluessel))
      if (!lex.eintraege.has(s)) lex.eintraege.set(s, { art: 'form', schluessel: s, form, kapitelId: k.id })
      lex.maxWoerter = Math.max(lex.maxWoerter, s.split(' ').length)
    }
  }
  return lex
}

/** Grundform (Lemma) eines Eintrags. */
export function lemmaVon(e: Eintrag): string | null {
  if (e.art === 'wort') return klein(e.wort.lemma)
  if (e.art === 'form') return klein(e.form.lemma)
  return null
}

export interface Segment {
  text: string
  schluessel?: string // nur bei Wörtern
  eintrag?: Eintrag
}

const WORT = /[A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû]+(?:['’][A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû]+)?/g

/** Sucht einen Eintrag für ein Wort (oder einen festen Ausdruck). */
export function finde(original: string, lex: Lexikon, satzAnfang: boolean): Eintrag {
  const s = klein(normalisiereApostroph(original))
  const grossGeschrieben = original[0] !== klein(original[0])
  // Großgeschriebene Namen mitten im Satz haben Vorrang (z. B. „Can“ als Name)
  if (grossGeschrieben && !satzAnfang && lex.namen.has(s)) {
    return { art: 'name', schluessel: s, name: lex.namen.get(s)! }
  }
  const e = lex.eintraege.get(s)
  if (e) return e
  if (lex.namen.has(s)) return { art: 'name', schluessel: s, name: lex.namen.get(s)! }
  if (s.includes("'")) {
    const [basis, endung] = s.split("'")
    if (lex.namen.has(basis)) return { art: 'name', schluessel: s, name: lex.namen.get(basis)!, endung }
  }
  return { art: 'unbekannt', schluessel: s }
}

/** Zerlegt einen Satz in antippbare Wörter (feste Ausdrücke zählen als ein Wort) und Zwischenraum. */
export function zerlege(satz: string, lex: Lexikon): Segment[] {
  const treffer = [...satz.matchAll(WORT)].map((m) => ({ text: m[0], start: m.index!, ende: m.index! + m[0].length }))
  const segmente: Segment[] = []
  let pos = 0
  let i = 0
  while (i < treffer.length) {
    let laenge = 1
    // längsten festen Ausdruck zuerst probieren
    for (let n = Math.min(lex.maxWoerter, treffer.length - i); n >= 2; n--) {
      const teil = treffer.slice(i, i + n)
      const nurLeerzeichen = teil.every((t, j) => j === 0 || /^\s+$/.test(satz.slice(teil[j - 1].ende, t.start)))
      if (!nurLeerzeichen) continue
      const s = klein(teil.map((t) => t.text).join(' '))
      if (lex.eintraege.has(s)) {
        laenge = n
        break
      }
    }
    const erstes = treffer[i]
    const letztes = treffer[i + laenge - 1]
    if (erstes.start > pos) segmente.push({ text: satz.slice(pos, erstes.start) })
    const davor = satz.slice(0, erstes.start)
    const satzAnfang = /^[\s„“"«(—–-]*$/.test(davor) || /[.!?…]["“”»]?\s*[„“"«]?$/.test(davor)
    const text = satz.slice(erstes.start, letztes.ende)
    const eintrag = finde(text.replace(/\s+/g, ' '), lex, satzAnfang)
    segmente.push({ text, schluessel: eintrag.schluessel, eintrag })
    pos = letztes.ende
    i += laenge
  }
  if (pos < satz.length) segmente.push({ text: satz.slice(pos) })
  return segmente
}
