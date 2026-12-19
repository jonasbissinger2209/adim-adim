// Die Schritte eines Kapitels: Einstieg, Lesen, Hören, Grammatik, Quiz.
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Fett, Hinweisbox, Karte, Knopf, SprechKnopf, Sterne } from '../komponenten/Basis'
import { Szene, Wortbild } from '../komponenten/Bilder'
import { Figur } from '../komponenten/Figur'
import { StimmenHinweis } from '../komponenten/StimmenHinweis'
import { TuerkischerText } from '../komponenten/Wort'
import { figur } from '../logik/inhalte'
import { setzeEinstellung, useSpielstand } from '../logik/speicher'
import { sprich, sprichFolge, stoppe } from '../logik/sprache'
import { klein } from '../logik/text'
import type { Kapitel, NeuesWort, Satz } from '../typen/inhalt'
import { QuizLauf } from '../uebungen/Uebungen'
import { GrammatikAnimationAnzeige } from './Animationen'

export type SchrittProps = { kapitel: Kapitel; weiter: () => void }

/* ---------------- 1. Einstieg ---------------- */

function WortKarte({ w }: { w: NeuesWort }) {
  const [offen, setOffen] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        setOffen(!offen)
        if (!offen) sprich(w.lemma)
      }}
      className="h-44 [perspective:800px]"
    >
      <motion.div className="relative h-full w-full [transform-style:preserve-3d]" animate={{ rotateY: offen ? 180 : 0 }} transition={{ duration: 0.45 }}>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-nacht/5 [backface-visibility:hidden]">
          <Wortbild name={w.bild} groesse={84} text={w.lemma} />
          <span className="text-xl font-bold">{w.lemma}</span>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-3xl bg-tuerkis p-3 text-center text-white [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <span className="text-lg font-bold">{w.lemma}</span>
          <span className="text-xl">{w.de}</span>
          <span className="mt-1 text-sm opacity-80">🔊 nochmal: antippen</span>
        </div>
      </motion.div>
    </button>
  )
}

export function Einstieg({ kapitel, weiter }: SchrittProps) {
  const [alle, setAlle] = useState(false)
  const einstieg = kapitel.neueWoerter.filter((w) => w.einstieg)
  return (
    <div className="space-y-5 px-4 pb-8">
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="overflow-hidden rounded-3xl shadow-sm ring-1 ring-nacht/5">
        <Szene name={kapitel.szene.bild} />
      </motion.div>
      <div>
        <div className="text-sm font-semibold text-terra">
          Buch {kapitel.buch} · Kapitel {kapitel.nummer}
        </div>
        <h1 className="text-3xl font-bold">{kapitel.titel}</h1>
        <div className="text-lg text-nacht/60">{kapitel.untertitel}</div>
        <p className="mt-3 text-[17px] leading-relaxed">{kapitel.einleitung}</p>
      </div>
      <div>
        <h2 className="mb-1 text-xl font-bold">Neue Wörter</h2>
        <p className="mb-3 text-nacht/60">Tippe auf eine Karte: Du hörst das Wort und siehst die Bedeutung.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {einstieg.map((w) => (
            <WortKarte key={w.lemma} w={w} />
          ))}
        </div>
      </div>
      <Karte>
        <button type="button" onClick={() => setAlle(!alle)} className="flex w-full items-center justify-between font-semibold">
          <span>Alle neuen Wörter ({kapitel.neueWoerter.length})</span>
          <span>{alle ? '▲' : '▼'}</span>
        </button>
        <AnimatePresence>
          {alle && (
            <motion.ul initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
              {kapitel.neueWoerter.map((w) => (
                <li key={w.lemma} className="flex items-center gap-3 border-b border-nacht/5 py-2.5 last:border-0">
                  <SprechKnopf text={w.lemma} klein />
                  <span className="font-bold">{w.lemma}</span>
                  <span className="text-nacht/70">– {w.de}</span>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </Karte>
      <Knopf breit onClick={weiter}>
        Los geht's: Lesen →
      </Knopf>
    </div>
  )
}

/* ---------------- 2. Lesen ---------------- */

function Sprechblase({
  satz,
  neueLemmata,
  uebersetzung,
  aktiv,
  onSatz,
}: {
  satz: Satz
  neueLemmata?: Set<string>
  uebersetzung: boolean
  aktiv?: boolean
  onSatz?: () => void
}) {
  const [de, setDe] = useState(false)
  const f = figur(satz.sprecher)
  const zeigeDe = uebersetzung || de
  if (satz.sprecher === 'erzaehler') {
    return (
      <div onClick={onSatz} className={`rounded-2xl px-4 py-3 text-center transition-colors ${aktiv ? 'bg-sand/50' : ''}`}>
        <div className="text-xl italic leading-relaxed">
          <TuerkischerText text={satz.tr} neueLemmata={neueLemmata} />
        </div>
        <div className="mt-1 flex items-center justify-center gap-2">
          <SprechKnopf text={satz.tr} klein />
          <button type="button" onClick={(e) => (e.stopPropagation(), setDe(!de))} className="rounded-full bg-nacht/5 px-2.5 py-1 text-sm">
            DE
          </button>
        </div>
        {zeigeDe && <div className="mt-1 text-nacht/60">{satz.de}</div>}
      </div>
    )
  }
  return (
    <div onClick={onSatz} className="flex items-start gap-2.5">
      <div className="mt-1 shrink-0">
        <Figur id={satz.sprecher} groesse={44} hintergrund={f?.farbe} />
      </div>
      <div className={`min-w-0 flex-1 rounded-2xl rounded-tl-sm px-4 py-3 transition-shadow ${aktiv ? 'ring-4 ring-sand' : ''}`} style={{ background: f?.farbe ?? '#fff' }}>
        <div className="text-xs font-bold uppercase tracking-wide text-nacht/50">{f?.name}</div>
        <div className="text-xl leading-relaxed">
          <TuerkischerText text={satz.tr} neueLemmata={neueLemmata} />
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <SprechKnopf text={satz.tr} klein />
          <button type="button" onClick={(e) => (e.stopPropagation(), setDe(!de))} className="rounded-full bg-white/70 px-2.5 py-1 text-sm">
            DE
          </button>
        </div>
        {zeigeDe && <div className="mt-1.5 text-[15px] text-nacht/70">{satz.de}</div>}
      </div>
    </div>
  )
}

export function Lesen({ kapitel, weiter }: SchrittProps) {
  const { einstellungen } = useSpielstand()
  const neueLemmata = useMemo(() => new Set(kapitel.neueWoerter.map((w) => klein(w.lemma))), [kapitel])
  return (
    <div className="px-4 pb-8">
      <Hinweisbox art="info" titel="So liest du">
        Tippe auf ein Wort: Du siehst die Übersetzung und die Bausteine. Neue Wörter sind <span className="underline decoration-terra decoration-dotted decoration-2 underline-offset-4">gepunktet unterstrichen</span>. „DE“ zeigt
        den ganzen Satz auf Deutsch.
      </Hinweisbox>
      <label className="mt-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3">
        <input
          type="checkbox"
          className="h-5 w-5 accent-tuerkis"
          checked={einstellungen.uebersetzungImmer}
          onChange={(e) => setzeEinstellung('uebersetzungImmer', e.target.checked)}
        />
        Alle Übersetzungen zeigen
      </label>
      <div className="mt-5 space-y-4">
        {kapitel.text.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.05, 0.6) }}>
            <Sprechblase satz={s} neueLemmata={neueLemmata} uebersetzung={einstellungen.uebersetzungImmer} />
          </motion.div>
        ))}
      </div>
      <div className="mt-8">
        <Knopf breit onClick={weiter}>
          Gelesen ✓ – weiter zum Hören
        </Knopf>
        <p className="mt-2 text-center text-sm text-nacht/60">Die {kapitel.neueWoerter.length} neuen Wörter landen dabei automatisch im Vokabeltrainer.</p>
      </div>
    </div>
  )
}

/* ---------------- 3. Hören ---------------- */

export function Hoeren({ kapitel, weiter }: SchrittProps) {
  const { einstellungen } = useSpielstand()
  const [aktiv, setAktiv] = useState<number | null>(null)
  const [spielt, setSpielt] = useState(false)
  const [versteckt, setVersteckt] = useState(false)
  const refs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => () => stoppe(), [])
  useEffect(() => {
    if (aktiv !== null) refs.current[aktiv]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [aktiv])

  async function abspielen(ab = 0) {
    setSpielt(true)
    const fertig = await sprichFolge(
      kapitel.text.map((s) => s.tr),
      { langsam: einstellungen.langsam, ab, beiSatz: setAktiv },
    )
    if (fertig) {
      setSpielt(false)
      setAktiv(null)
    }
  }

  function anhalten() {
    stoppe()
    setSpielt(false)
  }

  return (
    <div className="px-4 pb-8">
      <StimmenHinweis />
      <div className="sticky top-36 z-10 -mx-4 bg-creme/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => (spielt ? anhalten() : abspielen(aktiv ?? 0))}
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-tuerkis text-3xl text-white shadow-[0_5px_0_#0b6e70]"
            aria-label={spielt ? 'Anhalten' : 'Abspielen'}
          >
            {spielt ? '⏸' : '▶'}
          </motion.button>
          <div className="flex flex-1 flex-col gap-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="h-5 w-5 accent-tuerkis"
                checked={einstellungen.langsam}
                onChange={(e) => {
                  setzeEinstellung('langsam', e.target.checked)
                  if (spielt) anhalten()
                }}
              />
              🐢 Langsam vorlesen
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-5 w-5 accent-tuerkis" checked={versteckt} onChange={(e) => setVersteckt(e.target.checked)} />
              🙈 Text verstecken (nur hören)
            </label>
          </div>
        </div>
      </div>
      <p className="mb-4 mt-2 text-nacht/60">Hör dir die ganze Geschichte an. Der Satz, der gerade gelesen wird, ist markiert. Tippe auf einen Satz, um dort zu starten.</p>
      <div className={`space-y-4 transition ${versteckt ? 'blur-md select-none' : ''}`}>
        {kapitel.text.map((s, i) => (
          <div key={i} ref={(el) => void (refs.current[i] = el)}>
            <Sprechblase satz={s} uebersetzung={false} aktiv={aktiv === i} onSatz={() => abspielen(i)} />
          </div>
        ))}
      </div>
      <div className="mt-8">
        <Knopf
          breit
          onClick={() => {
            anhalten()
            weiter()
          }}
        >
          Weiter zur Grammatik →
        </Knopf>
      </div>
    </div>
  )
}

/* ---------------- 4. Grammatik ---------------- */

export function GrammatikSchritt({ kapitel, weiter }: SchrittProps) {
  const g = kapitel.grammatik
  return (
    <div className="space-y-5 px-4 pb-8">
      <div>
        <div className="text-sm font-semibold text-terra">Einfach erklärt</div>
        <h1 className="text-2xl font-bold leading-tight">{g.titel}</h1>
      </div>
      <div className="space-y-3 text-[17px] leading-relaxed">
        {g.erklaerung.map((p, i) => (
          <p key={i}>
            <Fett text={p} />
          </p>
        ))}
      </div>
      {g.animation && <GrammatikAnimationAnzeige animation={g.animation} />}
      <div>
        <h2 className="mb-2 text-lg font-bold">Beispiele aus der Geschichte</h2>
        <div className="space-y-2">
          {g.beispiele.map((b, i) => (
            <div key={i} className="flex items-center gap-3 rounded-2xl bg-white p-3">
              <SprechKnopf text={b.tr} klein />
              <div>
                <div className="text-lg font-medium">
                  <TuerkischerText text={b.tr} />
                </div>
                <div className="text-nacht/60">{b.de}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {g.eselsbruecke && (
        <Hinweisbox art="tipp" titel="Eselsbrücke">
          <Fett text={g.eselsbruecke} />
        </Hinweisbox>
      )}
      {g.typischeFehler && g.typischeFehler.length > 0 && (
        <Hinweisbox art="fehler" titel="Typische Fehler von Deutschsprachigen">
          <ul className="list-disc space-y-1 pl-5">
            {g.typischeFehler.map((f, i) => (
              <li key={i}>
                <Fett text={f} />
              </li>
            ))}
          </ul>
        </Hinweisbox>
      )}
      <Knopf breit onClick={weiter}>
        Verstanden – zum Quiz →
      </Knopf>
    </div>
  )
}

/* ---------------- 5. Quiz ---------------- */

export function QuizSchritt({ kapitel, weiter, onErgebnis }: SchrittProps & { onErgebnis: (anteil: number) => void }) {
  const [ergebnis, setErgebnis] = useState<boolean[] | null>(null)
  const [runde, setRunde] = useState(0)
  if (!ergebnis) {
    return (
      <QuizLauf
        key={runde}
        uebungen={kapitel.uebungen}
        onFertig={(e) => {
          setErgebnis(e)
          onErgebnis(e.filter(Boolean).length / e.length)
        }}
      />
    )
  }
  const richtig = ergebnis.filter(Boolean).length
  const anteil = richtig / ergebnis.length
  const sterne = anteil >= 0.9 ? 3 : anteil >= 0.7 ? 2 : 1
  const text = anteil >= 0.9 ? 'Ausgezeichnet! 🎉' : anteil >= 0.7 ? 'Gut gemacht! 👏' : 'Weiter üben – du schaffst das! 💪'
  return (
    <div className="flex flex-col items-center px-6 pt-10 pb-8 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
        <Sterne anzahl={sterne} groesse="text-5xl" />
      </motion.div>
      <h2 className="mt-4 text-2xl font-bold">{text}</h2>
      <p className="mt-2 text-lg">
        {richtig} von {ergebnis.length} richtig ({Math.round(anteil * 100)} %)
      </p>
      <div className="mt-8 grid w-full max-w-sm gap-3">
        <Knopf breit onClick={weiter}>
          Weiter zum Gespräch →
        </Knopf>
        <Knopf
          breit
          art="zweit"
          onClick={() => {
            setErgebnis(null)
            setRunde((r) => r + 1)
          }}
        >
          Quiz wiederholen
        </Knopf>
      </div>
    </div>
  )
}
