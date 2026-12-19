// Alle Übungsarten und der gemeinsame Ablauf (Tipp → Prüfen → Rückmeldung → Weiter).
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Balken, Fett, Knopf, SprechKnopf } from '../komponenten/Basis'
import { TuerkischerText } from '../komponenten/Wort'
import { sprich } from '../logik/sprache'
import { useSpielstand } from '../logik/speicher'
import { istHell, klein, letzterVokal, mische, vergleichsform } from '../logik/text'
import type { Uebung, UebungAuswahl, UebungHoeren, UebungLuecke, UebungReihenfolge, UebungSuffix } from '../typen/inhalt'

type Antwort = number | string | null

const AUFGABEN: Record<Uebung['typ'], string> = {
  auswahl: 'Wähle die richtige Antwort',
  hoeren: 'Hör gut zu',
  luecke: 'Fülle die Lücke',
  reihenfolge: 'Bring die Wörter in die richtige Reihenfolge',
  suffix: 'Hänge die richtige Endung an',
}

export function pruefe(u: Uebung, a: Antwort): boolean {
  if (a === null) return false
  switch (u.typ) {
    case 'auswahl':
    case 'hoeren':
      return a === u.richtig
    case 'luecke':
      return u.loesungen.some((l) => vergleichsform(l) === vergleichsform(String(a)))
    case 'reihenfolge':
      return vergleichsform(String(a)) === vergleichsform(u.loesung)
    case 'suffix':
      return klein(String(a)) === klein(u.loesung)
  }
}

function richtigeLoesung(u: Uebung): string {
  switch (u.typ) {
    case 'auswahl':
    case 'hoeren':
      return u.optionen[u.richtig]
    case 'luecke':
      return u.satz.replace('___', u.loesungen[0])
    case 'reihenfolge':
      return u.loesung
    case 'suffix':
      return u.loesung
  }
}

/** Türkischer Text, der nach dem Prüfen zur Bestätigung vorgelesen wird. */
function vorlesetext(u: Uebung): string | null {
  if (u.typ === 'luecke' || u.typ === 'reihenfolge' || u.typ === 'suffix') return richtigeLoesung(u)
  return null
}

export function QuizLauf({ uebungen, onFertig, kopf }: { uebungen: Uebung[]; onFertig: (ergebnisse: boolean[]) => void; kopf?: React.ReactNode }) {
  const [index, setIndex] = useState(0)
  const [antwort, setAntwort] = useState<Antwort>(null)
  const [geprueft, setGeprueft] = useState(false)
  const [tipp, setTipp] = useState(false)
  const [ergebnisse, setErgebnisse] = useState<boolean[]>([])
  const { einstellungen } = useSpielstand()
  const u = uebungen[index]
  const richtig = geprueft && pruefe(u, antwort)

  function pruefen() {
    setGeprueft(true)
    const ok = pruefe(u, antwort)
    setErgebnisse((e) => [...e, ok])
    navigator.vibrate?.(ok ? 30 : [40, 60, 40])
    const t = vorlesetext(u)
    if (t) sprich(t, einstellungen.langsam)
  }

  function weiter() {
    if (index + 1 >= uebungen.length) {
      onFertig(ergebnisse)
      return
    }
    setIndex(index + 1)
    setAntwort(null)
    setGeprueft(false)
    setTipp(false)
  }

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      {kopf}
      <div className="flex items-center gap-3 px-4 pt-2">
        <Balken anteil={(index + (geprueft ? 1 : 0)) / uebungen.length} />
        <span className="shrink-0 text-sm text-nacht/60">
          {index + 1}/{uebungen.length}
        </span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          className="flex-1 px-4 pt-4 pb-48"
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -40, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="text-sm font-semibold uppercase tracking-wide text-nacht/50">{AUFGABEN[u.typ]}</div>
            <button
              type="button"
              onClick={() => setTipp(true)}
              disabled={tipp || geprueft}
              className="rounded-full bg-sand/40 px-3 py-1.5 text-sm font-semibold disabled:opacity-40"
            >
              💡 Tipp
            </button>
          </div>
          <AnimatePresence>
            {tipp && !geprueft && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mb-4 overflow-hidden rounded-2xl bg-sand/30 p-3">
                💡 {u.tipp}
              </motion.div>
            )}
          </AnimatePresence>
          {u.typ === 'auswahl' && <Auswahl u={u} antwort={antwort as number | null} setAntwort={setAntwort} geprueft={geprueft} />}
          {u.typ === 'hoeren' && <Hoeren u={u} antwort={antwort as number | null} setAntwort={setAntwort} geprueft={geprueft} />}
          {u.typ === 'luecke' && <Luecke u={u} antwort={antwort as string | null} setAntwort={setAntwort} geprueft={geprueft} />}
          {u.typ === 'reihenfolge' && <Reihenfolge u={u} setAntwort={setAntwort} geprueft={geprueft} />}
          {u.typ === 'suffix' && <Suffix u={u} setAntwort={setAntwort} geprueft={geprueft} />}
        </motion.div>
      </AnimatePresence>

      <div className="sicher-unten fixed inset-x-0 bottom-0 z-30">
        <AnimatePresence>
          {geprueft && (
            <motion.div
              initial={{ y: 120 }}
              animate={{ y: 0 }}
              exit={{ y: 120 }}
              className={`mx-auto max-w-lg rounded-t-3xl px-5 pt-4 pb-2 ${richtig ? 'bg-salbei-hell' : 'bg-terra-hell'}`}
            >
              <div className="text-lg font-bold">{richtig ? 'Richtig! 🎉' : 'Leider nicht ganz.'}</div>
              {!richtig && (
                <div className="mt-1">
                  Richtig ist: <strong>{richtigeLoesung(u)}</strong>
                </div>
              )}
              {u.erklaerung && (
                <div className="mt-1 text-[15px]">
                  <Fett text={u.erklaerung} />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        <div className={`mx-auto max-w-lg px-4 pt-2 pb-4 ${geprueft ? (richtig ? 'bg-salbei-hell' : 'bg-terra-hell') : 'bg-creme/95'}`}>
          {!geprueft ? (
            <Knopf breit onClick={pruefen} deaktiviert={antwort === null}>
              Prüfen
            </Knopf>
          ) : (
            <Knopf breit art={richtig ? 'haupt' : 'gefahr'} onClick={weiter}>
              {index + 1 >= uebungen.length ? 'Fertig' : 'Weiter'}
            </Knopf>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Auswahl & Hören ---------------- */

function Optionen({ optionen, richtig, antwort, setAntwort, geprueft }: { optionen: string[]; richtig: number; antwort: number | null; setAntwort: (a: number) => void; geprueft: boolean }) {
  const reihenfolge = useMemo(() => mische(optionen.map((_, i) => i)), [optionen])
  return (
    <div className="mt-4 grid gap-3">
      {reihenfolge.map((i) => {
        const gewaehlt = antwort === i
        let stil = 'bg-white border-nacht/10'
        if (gewaehlt && !geprueft) stil = 'bg-tuerkis-hell border-tuerkis'
        if (geprueft && i === richtig) stil = 'bg-salbei-hell border-salbei'
        else if (geprueft && gewaehlt) stil = 'bg-terra-hell border-terra'
        return (
          <motion.button
            key={i}
            type="button"
            whileTap={{ scale: 0.98 }}
            disabled={geprueft}
            onClick={() => setAntwort(i)}
            className={`rounded-2xl border-2 px-4 py-3.5 text-left text-lg font-medium ${stil}`}
          >
            {optionen[i]}
          </motion.button>
        )
      })}
    </div>
  )
}

function Auswahl({ u, antwort, setAntwort, geprueft }: { u: UebungAuswahl; antwort: number | null; setAntwort: (a: Antwort) => void; geprueft: boolean }) {
  return (
    <div>
      <div className="text-xl font-semibold leading-snug">{u.frage}</div>
      {u.satz && (
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-4 text-xl">
          <SprechKnopf text={u.satz} klein />
          <TuerkischerText text={u.satz} />
        </div>
      )}
      <Optionen optionen={u.optionen} richtig={u.richtig} antwort={antwort} setAntwort={setAntwort} geprueft={geprueft} />
    </div>
  )
}

function Hoeren({ u, antwort, setAntwort, geprueft }: { u: UebungHoeren; antwort: number | null; setAntwort: (a: Antwort) => void; geprueft: boolean }) {
  useEffect(() => {
    const t = setTimeout(() => sprich(u.audio), 400)
    return () => clearTimeout(t)
  }, [u.audio])
  return (
    <div>
      <div className="flex items-center justify-center gap-4 py-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={() => sprich(u.audio)}
          className="flex h-24 w-24 items-center justify-center rounded-full bg-tuerkis text-4xl text-white shadow-[0_6px_0_#0b6e70]"
          aria-label="Nochmal anhören"
        >
          🔊
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={() => sprich(u.audio, true)}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-tuerkis-hell text-2xl"
          aria-label="Langsam anhören"
        >
          🐢
        </motion.button>
      </div>
      {geprueft && (
        <div className="mb-2 rounded-2xl bg-white p-3 text-center text-lg">
          <TuerkischerText text={u.audio} />
        </div>
      )}
      <div className="text-xl font-semibold">{u.frage}</div>
      <Optionen optionen={u.optionen} richtig={u.richtig} antwort={antwort} setAntwort={setAntwort} geprueft={geprueft} />
    </div>
  )
}

/* ---------------- Lücke ---------------- */

function Luecke({ u, antwort, setAntwort, geprueft }: { u: UebungLuecke; antwort: string | null; setAntwort: (a: Antwort) => void; geprueft: boolean }) {
  const [vor, nach] = u.satz.split('___')
  const bank = useMemo(() => mische(u.wortbank), [u.wortbank])
  const ok = geprueft && pruefe(u, antwort)
  return (
    <div>
      <div className="rounded-2xl bg-white p-5 text-2xl leading-loose">
        {vor}
        <button
          type="button"
          disabled={geprueft}
          onClick={() => setAntwort(null)}
          className={`mx-1 inline-block min-w-20 rounded-xl border-b-4 px-3 align-middle leading-normal ${
            antwort ? (geprueft ? (ok ? 'border-salbei bg-salbei-hell' : 'border-terra bg-terra-hell') : 'border-tuerkis bg-tuerkis-hell') : 'border-nacht/30 bg-nacht/5'
          }`}
        >
          {antwort ?? '\u00A0'}
        </button>
        {nach}
      </div>
      <div className="mt-2 px-1 text-nacht/60">{u.de}</div>
      <div className="mt-6 flex flex-wrap gap-3">
        {bank.map((w) => (
          <motion.button
            key={w}
            type="button"
            whileTap={{ scale: 0.94 }}
            disabled={geprueft}
            onClick={() => setAntwort(w)}
            className={`rounded-2xl border-2 bg-white px-4 py-2.5 text-xl font-medium shadow-[0_3px_0_rgba(29,53,87,0.15)] ${antwort === w ? 'opacity-30' : ''}`}
          >
            {w}
          </motion.button>
        ))}
      </div>
    </div>
  )
}

/* ---------------- Reihenfolge (antippen oder ziehen) ---------------- */

function punktAus(e: MouseEvent | TouchEvent | PointerEvent): { x: number; y: number } {
  if ('changedTouches' in e && e.changedTouches.length) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY }
  const m = e as MouseEvent
  return { x: m.clientX, y: m.clientY }
}

function Reihenfolge({ u, setAntwort, geprueft }: { u: UebungReihenfolge; setAntwort: (a: Antwort) => void; geprueft: boolean }) {
  const woerter = useMemo(() => u.loesung.split(/\s+/), [u.loesung])
  const pool = useMemo(() => {
    let m = mische(woerter.map((_, i) => i))
    for (let n = 0; n < 5 && m.map((i) => woerter[i]).join(' ') === u.loesung; n++) m = mische(m)
    return m
  }, [woerter, u.loesung])
  const [gewaehlt, setGewaehlt] = useState<number[]>([])
  const zielRef = useRef<HTMLDivElement>(null)
  const chipRefs = useRef(new Map<number, HTMLElement>())
  const letzterZug = useRef(0)

  useEffect(() => {
    setAntwort(gewaehlt.length === woerter.length ? gewaehlt.map((i) => woerter[i]).join(' ') : null)
  }, [gewaehlt, woerter, setAntwort])

  function position(p: { x: number; y: number }, ohne?: number): number {
    const liste = gewaehlt.filter((i) => i !== ohne)
    for (let k = 0; k < liste.length; k++) {
      const r = chipRefs.current.get(liste[k])?.getBoundingClientRect()
      if (!r) continue
      if (p.y < r.top) return k
      if (p.y <= r.bottom && p.x < r.left + r.width / 2) return k
    }
    return liste.length
  }

  function imZiel(p: { x: number; y: number }) {
    const r = zielRef.current?.getBoundingClientRect()
    return !!r && p.x >= r.left - 20 && p.x <= r.right + 20 && p.y >= r.top - 30 && p.y <= r.bottom + 30
  }

  function ablegen(i: number, p: { x: number; y: number }, ausZiel: boolean) {
    letzterZug.current = Date.now()
    if (!imZiel(p)) {
      if (ausZiel) setGewaehlt((g) => g.filter((x) => x !== i))
      return
    }
    setGewaehlt((g) => {
      const liste = g.filter((x) => x !== i)
      const pos = position(p, i)
      liste.splice(pos, 0, i)
      return liste
    })
  }

  const tippen = (f: () => void) => () => {
    if (Date.now() - letzterZug.current < 300 || geprueft) return
    f()
  }

  const chipStil = 'select-none touch-none rounded-2xl border-2 bg-white px-3.5 py-2 text-xl font-medium shadow-[0_3px_0_rgba(29,53,87,0.15)]'

  return (
    <div>
      <div className="text-lg text-nacht/70">Übersetze:</div>
      <div className="mb-4 text-xl font-semibold">„{u.de}“</div>
      <div
        ref={zielRef}
        className={`flex min-h-24 flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed p-3 ${
          geprueft ? 'border-transparent bg-white' : 'border-nacht/20 bg-white/60'
        }`}
      >
        {gewaehlt.length === 0 && <span className="self-center px-1 text-nacht/40">Tippe die Wörter an oder ziehe sie hierher …</span>}
        {gewaehlt.map((i) => (
          <motion.div
            key={i}
            layout
            ref={(el) => {
              if (el) chipRefs.current.set(i, el)
              else chipRefs.current.delete(i)
            }}
            drag={!geprueft}
            dragSnapToOrigin
            dragElastic={0.9}
            whileDrag={{ scale: 1.08, zIndex: 10 }}
            onDragEnd={(e) => ablegen(i, punktAus(e as PointerEvent), true)}
            onTap={tippen(() => setGewaehlt((g) => g.filter((x) => x !== i)))}
            className={`${chipStil} cursor-grab border-tuerkis/40`}
          >
            {woerter[i]}
          </motion.div>
        ))}
      </div>
      <div className="mt-6 flex min-h-14 flex-wrap gap-2">
        {pool.map((i) =>
          gewaehlt.includes(i) ? (
            <div key={i} className={`${chipStil} invisible`}>
              {woerter[i]}
            </div>
          ) : (
            <motion.div
              key={i}
              layout
              drag={!geprueft}
              dragSnapToOrigin
              dragElastic={0.9}
              whileDrag={{ scale: 1.08, zIndex: 10 }}
              onDragEnd={(e) => ablegen(i, punktAus(e as PointerEvent), false)}
              onTap={tippen(() => setGewaehlt((g) => [...g, i]))}
              className={`${chipStil} cursor-grab`}
            >
              {woerter[i]}
            </motion.div>
          ),
        )}
      </div>
    </div>
  )
}

/* ---------------- Suffix anhängen ---------------- */

function Suffix({ u, setAntwort, geprueft }: { u: UebungSuffix; setAntwort: (a: Antwort) => void; geprueft: boolean }) {
  const [teile, setTeile] = useState<string[]>([])
  const lv = letzterVokal(u.stamm)
  const bausteine = useMemo(() => mische(u.bausteine), [u.bausteine])
  useEffect(() => {
    setAntwort(teile.length ? u.stamm + teile.join('') : null)
  }, [teile, u.stamm, setAntwort])

  return (
    <div>
      <div className="text-xl font-semibold">{u.aufgabe}</div>
      <div className="mt-6 flex min-h-20 items-center justify-center rounded-3xl bg-white p-4">
        <span className="rounded-xl bg-nacht px-3 py-2 text-3xl font-bold text-white">
          {lv
            ? [...u.stamm].map((c, i) => (
                <span key={i} className={i === lv.index ? (istHell(lv.vokal) ? 'text-tuerkis-hell underline' : 'text-sand underline') : ''}>
                  {c}
                </span>
              ))
            : u.stamm}
        </span>
        <AnimatePresence>
          {teile.map((t, i) => (
            <motion.span
              key={`${t}-${i}`}
              initial={{ x: 80, y: 40, opacity: 0, rotate: 10 }}
              animate={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
              exit={{ x: 60, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16 }}
              className="-ml-0.5 rounded-xl bg-terra px-2.5 py-2 text-3xl font-bold text-white"
            >
              {t}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      {lv && (
        <div className="mt-2 text-center text-sm text-nacht/60">
          Letzter Vokal: <strong>{lv.vokal}</strong>
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {bausteine.map((b) => (
          <motion.button
            key={b}
            type="button"
            whileTap={{ scale: 0.9 }}
            disabled={geprueft}
            onClick={() => setTeile((t) => [...t, b])}
            className="rounded-2xl border-2 border-terra/40 bg-white px-5 py-3 text-2xl font-bold text-terra shadow-[0_3px_0_rgba(224,122,95,0.3)]"
          >
            -{b}
          </motion.button>
        ))}
      </div>
      {teile.length > 0 && !geprueft && (
        <div className="mt-4 text-center">
          <Knopf art="leise" onClick={() => setTeile((t) => t.slice(0, -1))}>
            ↩ Letzten Baustein entfernen
          </Knopf>
        </div>
      )}
    </div>
  )
}
