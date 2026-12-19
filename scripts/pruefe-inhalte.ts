// Prüfskript für alle Lerninhalte.  Aufruf:  npm run pruefen
//
// Kontrolliert für jedes Kapitel:
//  1. Jedes Wort in Text, Übungen und Dialog ist bekannt (vorher eingeführt oder neu in diesem Kapitel).
//  2. Mindestens 95 % der Wörter im Text sind schon bekannt (Einstiegsphase: nur Warnung).
//  3. Grammatik-Budget: Jeder Wortbaustein wurde schon eingeführt (laut content/grammatik.json).
//  4. Wiederholung: Neue Wörter kommen in den folgenden Kapiteln wieder vor.
//  5. Vollständigkeit: neue Wörter im Text, Dialog erreichbar, Übungen lösbar.
//  6. Liste aller Stellen, die ein Muttersprachler prüfen sollte.

import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Abschlusstest, Eigenname, GrammatikEintrag, Kapitel, Satz, Uebung } from '../src/typen/inhalt'
import { baueLexikon, lemmaVon, zerlege, type Lexikon } from '../src/logik/lexikon'
import { klein } from '../src/logik/text'

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..', 'content')
const MIN_ABDECKUNG = 0.95
const WIEDERHOLUNG_FENSTER = 5
const WIEDERHOLUNG_MIN = 2

const rot = (s: string) => `\x1b[31m${s}\x1b[0m`
const gelb = (s: string) => `\x1b[33m${s}\x1b[0m`
const gruen = (s: string) => `\x1b[32m${s}\x1b[0m`
const grau = (s: string) => `\x1b[90m${s}\x1b[0m`
const fett = (s: string) => `\x1b[1m${s}\x1b[0m`

const lies = <T>(pfad: string): T => JSON.parse(readFileSync(pfad, 'utf8')) as T

const eigennamen = lies<Eigenname[]>(join(WURZEL, 'eigennamen.json'))
const grammatik = lies<GrammatikEintrag[]>(join(WURZEL, 'grammatik.json'))

// Alle Kapitel aller Bücher in Lernreihenfolge
const kapitel: Kapitel[] = []
const tests: Abschlusstest[] = []
for (const ordner of readdirSync(WURZEL).filter((d) => /^buch\d+$/.test(d)).sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)))) {
  const pfad = join(WURZEL, ordner)
  for (const datei of readdirSync(pfad).filter((f) => /^kapitel\d+\.json$/.test(f)).sort()) {
    try {
      kapitel.push(lies<Kapitel>(join(pfad, datei)))
    } catch (e) {
      console.log(rot(`✗ ${ordner}/${datei} ist kein gültiges JSON: ${(e as Error).message}`))
      process.exitCode = 1
    }
  }
  if (existsSync(join(pfad, 'abschlusstest.json'))) tests.push(lies<Abschlusstest>(join(pfad, 'abschlusstest.json')))
}
kapitel.sort((a, b) => a.buch - b.buch || a.nummer - b.nummer)

let fehlerGesamt = 0
let warnungenGesamt = 0
const pruefliste: string[] = []

function grammatikErlaubt(id: string, k: { buch: number; nummer: number }): boolean | 'unbekannt' {
  const g = grammatik.find((x) => x.id === id)
  if (!g) return 'unbekannt'
  return g.buch < k.buch || (g.buch === k.buch && g.kapitel <= k.nummer)
}

/** Alle Wörter (Segmente) eines Satzes, ohne Satzzeichen. */
function woerter(satz: string, lex: Lexikon) {
  return zerlege(satz, lex).filter((s) => s.eintrag)
}

/** Türkische Sätze aus Übungen, die korrekt sein müssen (falsche Antwortoptionen werden NICHT geprüft). */
function uebungsSaetze(u: Uebung): string[] {
  switch (u.typ) {
    case 'auswahl':
      return u.satz ? [u.satz] : []
    case 'luecke':
      return [u.satz.replace('___', u.loesungen[0])]
    case 'reihenfolge':
      return [u.loesung]
    case 'hoeren':
      return [u.audio]
    case 'suffix':
      return [u.loesung]
  }
}

function pruefeUebung(u: Uebung, ort: string, fehler: string[]) {
  if (!u.tipp) fehler.push(`${ort}: Tipp fehlt`)
  if ((u.typ === 'auswahl' || u.typ === 'hoeren') && (u.richtig < 0 || u.richtig >= u.optionen.length))
    fehler.push(`${ort}: „richtig“ zeigt auf keine Option`)
  if (u.typ === 'luecke') {
    if (!u.satz.includes('___')) fehler.push(`${ort}: Lücke „___“ fehlt im Satz`)
    if (!u.loesungen.some((l) => u.wortbank.includes(l))) fehler.push(`${ort}: Lösung steht nicht in der Wortbank`)
  }
  if (u.typ === 'suffix') {
    const rest = klein(u.loesung).startsWith(klein(u.stamm)) ? klein(u.loesung).slice(u.stamm.length) : null
    const baubar = (r: string): boolean => r === '' || u.bausteine.some((b) => r.startsWith(klein(b)) && baubar(r.slice(b.length)))
    if (rest === null || !baubar(rest)) fehler.push(`${ort}: Lösung „${u.loesung}“ lässt sich nicht aus Stamm + Bausteinen bilden`)
  }
}

kapitel.forEach((k, index) => {
  const fehler: string[] = []
  const warnungen: string[] = []
  const infos: string[] = []
  const bisher = kapitel.slice(0, index + 1)
  const lex = baueLexikon(bisher, eigennamen)
  const neueLemmata = new Set(k.neueWoerter.map((w) => klein(w.lemma)))

  // Doppelte Einführung?
  const vorherLex = baueLexikon(kapitel.slice(0, index), eigennamen)
  for (const w of k.neueWoerter) {
    const l = klein(w.lemma)
    if (vorherLex.lemmata.has(l)) fehler.push(`„${w.lemma}“ ist schon in ${vorherLex.lemmata.get(l)!.kapitelId} eingeführt`)
  }

  // Wörter prüfen
  const pruefeSaetze = (saetze: string[], ort: string, zaehlen: boolean) => {
    let gesamt = 0
    let neu = 0
    saetze.forEach((satz, i) => {
      for (const s of woerter(satz, lex)) {
        const e = s.eintrag!
        if (e.art === 'name') continue
        if (zaehlen) gesamt++
        if (e.art === 'unbekannt') {
          fehler.push(`Unbekanntes Wort „${s.text}“ (${ort} ${i + 1}: „${satz}“)`)
          continue
        }
        const lemma = lemmaVon(e)!
        if (!lex.lemmata.has(lemma)) {
          fehler.push(`Form „${s.text}“ gehört zu „${lemma}“ – diese Grundform ist noch nicht eingeführt (${ort} ${i + 1})`)
          continue
        }
        if (zaehlen && neueLemmata.has(lemma)) neu++
        if (e.art === 'form') {
          for (const t of e.form.teile ?? []) {
            if (!t.grammatik) continue
            const erlaubt = grammatikErlaubt(t.grammatik, k)
            if (erlaubt === 'unbekannt') fehler.push(`Grammatik-ID „${t.grammatik}“ (in „${s.text}“) fehlt in grammatik.json`)
            else if (!erlaubt) {
              const meldung = `„${s.text}“ nutzt „${t.grammatik}“, das erst später eingeführt wird`
              if (e.form.vorschau) infos.push(meldung + ' (als Vorschau markiert – in Ordnung)')
              else fehler.push(meldung + ` (${ort} ${i + 1})`)
            }
          }
        }
      }
    })
    return { gesamt, neu }
  }

  const textSaetze = k.text.map((s) => s.tr)
  const { gesamt, neu } = pruefeSaetze(textSaetze, 'Satz', true)
  k.uebungen.forEach((u, i) => {
    pruefeSaetze(uebungsSaetze(u), `Übung ${i + 1}, Satz`, false)
    pruefeUebung(u, `Übung ${i + 1} (${u.typ})`, fehler)
  })

  // Dialog
  const d = k.dialog
  const dialogSaetze: string[] = []
  for (const [id, n] of Object.entries(d.knoten)) {
    dialogSaetze.push(n.sagt)
    for (const a of n.antworten ?? []) {
      if (a.bewertung !== 'falsch') dialogSaetze.push(a.tr)
      if (!d.knoten[a.weiter]) fehler.push(`Dialog: Knoten „${id}“ verweist auf fehlenden Knoten „${a.weiter}“`)
    }
    if (n.eingabe) {
      dialogSaetze.push(...n.eingabe.akzeptiert)
      if (!d.knoten[n.eingabe.weiter]) fehler.push(`Dialog: Eingabe in „${id}“ verweist auf fehlenden Knoten „${n.eingabe.weiter}“`)
    }
    if (!n.ende && !n.antworten?.length && !n.eingabe) fehler.push(`Dialog: Knoten „${id}“ ist eine Sackgasse (kein Ende, keine Antworten)`)
    if (n.antworten && !n.antworten.some((a) => a.bewertung !== 'falsch')) fehler.push(`Dialog: Knoten „${id}“ hat keine richtige Antwort`)
  }
  pruefeSaetze(dialogSaetze, 'Dialogsatz', false)
  const erreichbar = new Set<string>()
  const offen = [d.start]
  while (offen.length) {
    const id = offen.pop()!
    if (erreichbar.has(id) || !d.knoten[id]) continue
    erreichbar.add(id)
    const n = d.knoten[id]
    n.antworten?.forEach((a) => offen.push(a.weiter))
    if (n.eingabe) offen.push(n.eingabe.weiter)
  }
  for (const id of Object.keys(d.knoten)) if (!erreichbar.has(id)) warnungen.push(`Dialog: Knoten „${id}“ ist nicht erreichbar`)
  if (![...erreichbar].some((id) => d.knoten[id].ende)) fehler.push('Dialog: Kein Ende erreichbar')

  // Neue Wörter: Anzahl, Vorkommen im Text
  const anzahl = k.neueWoerter.length
  if (!k.einstiegsphase && (anzahl < 8 || anzahl > 15)) warnungen.push(`${anzahl} neue Wörter (empfohlen: 8–15)`)
  const imText = new Set<string>()
  for (const satz of [...textSaetze, ...dialogSaetze]) for (const s of woerter(satz, lex)) {
    const l = s.eintrag && lemmaVon(s.eintrag)
    if (l) imText.add(l)
  }
  for (const l of neueLemmata) if (!imText.has(l)) fehler.push(`Neues Wort „${l}“ kommt weder im Text noch im Dialog vor`)
  if (k.neueWoerter.filter((w) => w.einstieg).length > 5) warnungen.push('Mehr als 5 Wörter für den Einstieg markiert')
  for (const w of k.neueWoerter.filter((w) => w.einstieg && !w.bild)) warnungen.push(`Einstiegswort „${w.lemma}“ hat kein Bild`)

  // Abdeckung
  const abdeckung = gesamt ? (gesamt - neu) / gesamt : 1
  const abdeckungText = `${(abdeckung * 100).toFixed(1).replace('.', ',')} % bekannte Wörter im Text (${gesamt - neu} von ${gesamt})`
  if (abdeckung < MIN_ABDECKUNG) {
    if (k.einstiegsphase) infos.push(abdeckungText + ' – Einstiegsphase, darum in Ordnung')
    else fehler.push(abdeckungText + ' – Ziel: mindestens 95 %')
  }

  // Wiederholung in den Folgekapiteln (nur innerhalb vorhandener Kapitel)
  const folge = kapitel.slice(index + 1, index + 1 + WIEDERHOLUNG_FENSTER)
  if (folge.length) {
    const alleLex = baueLexikon(kapitel, eigennamen)
    const lemmataJeKapitel = folge.map((f) => {
      const set = new Set<string>()
      const saetze = [
        ...f.text.map((s) => s.tr),
        ...Object.values(f.dialog.knoten).flatMap((n) => [n.sagt, ...(n.antworten ?? []).filter((a) => a.bewertung !== 'falsch').map((a) => a.tr)]),
      ]
      for (const satz of saetze) for (const s of woerter(satz, alleLex)) {
        const l = s.eintrag && lemmaVon(s.eintrag)
        if (l) set.add(l)
      }
      return set
    })
    const ziel = Math.min(WIEDERHOLUNG_MIN, folge.length)
    for (const l of neueLemmata) {
      const n = lemmataJeKapitel.filter((set) => set.has(l)).length
      if (n < ziel) warnungen.push(`Neues Wort „${l}“ kommt in den nächsten ${folge.length} Kapitel(n) nur ${n}× wieder vor (Ziel: ${ziel})`)
    }
  }

  // Ausgabe
  console.log('\n' + fett(`Buch ${k.buch} · Kapitel ${k.nummer} „${k.titel}“`) + grau(`  (${anzahl} neue Wörter)`))
  for (const m of new Set(fehler)) console.log('  ' + rot('✗ ' + m))
  warnungen.forEach((w) => console.log('  ' + gelb('⚠ ' + w)))
  for (const m of new Set(infos)) console.log('  ' + grau('ℹ ' + m))
  if (abdeckung >= MIN_ABDECKUNG) console.log('  ' + gruen('✓ ' + abdeckungText))
  if (!fehler.length) console.log('  ' + gruen('✓ Keine Fehler'))
  fehlerGesamt += fehler.length
  warnungenGesamt += warnungen.length
  for (const p of k.zuPruefen ?? []) pruefliste.push(`Buch ${k.buch} · Kap. ${k.nummer}: „${p.stelle}“ – ${p.grund}`)
})

// Abschlusstests: Wörter müssen im ganzen Buch bekannt sein
for (const t of tests) {
  const fehler: string[] = []
  const lex = baueLexikon(kapitel.filter((k) => k.buch <= t.buch), eigennamen)
  const saetze: Satz[] = []
  t.bereiche.forEach((b) => {
    saetze.push(...(b.lesetext ?? []))
    b.uebungen.forEach((u, i) => {
      pruefeUebung(u, `${b.titel}, Aufgabe ${i + 1}`, fehler)
      uebungsSaetze(u).forEach((tr) => saetze.push({ sprecher: 'erzaehler', tr, de: '' }))
    })
  })
  for (const s of saetze) for (const w of woerter(s.tr, lex)) {
    if (w.eintrag!.art === 'unbekannt') fehler.push(`Unbekanntes Wort „${w.text}“ in „${s.tr}“`)
  }
  console.log('\n' + fett(t.titel) + (t.vorlaeufig ? grau('  (vorläufig)') : ''))
  fehler.forEach((f) => console.log('  ' + rot('✗ ' + f)))
  if (!fehler.length) console.log('  ' + gruen('✓ Keine Fehler'))
  fehlerGesamt += fehler.length
}

if (pruefliste.length) {
  console.log('\n' + fett('Bitte von einem Muttersprachler prüfen lassen:'))
  pruefliste.forEach((p) => console.log('  ' + gelb('? ') + p))
}

console.log(
  '\n' +
    (fehlerGesamt ? rot(`${fehlerGesamt} Fehler`) : gruen('0 Fehler')) +
    ', ' +
    (warnungenGesamt ? gelb(`${warnungenGesamt} Warnungen`) : '0 Warnungen') +
    ` in ${kapitel.length} Kapiteln.`,
)
if (fehlerGesamt) process.exitCode = 1
