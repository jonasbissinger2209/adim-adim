// Animierte Grammatik-Darstellungen.
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Knopf } from '../komponenten/Basis'
import { sprich } from '../logik/sprache'
import { istHell, letzterVokal } from '../logik/text'
import type { GrammatikAnimation } from '../typen/inhalt'

export function GrammatikAnimationAnzeige({ animation }: { animation: GrammatikAnimation }) {
  if (animation.typ === 'andocken') return <Andocken a={animation} />
  if (animation.typ === 'buchstaben') return <Buchstaben a={animation} />
  if (animation.typ === 'vierfach') return <Vierfach a={animation} />
  return <Satzbau a={animation} />
}

const farbeFuer = (vokal: string) => (istHell(vokal) ? { bg: 'bg-tuerkis', text: 'text-tuerkis', name: 'hell' } : { bg: 'bg-terra', text: 'text-terra', name: 'dunkel' })

function Punkte({ anzahl, aktiv, setAktiv }: { anzahl: number; aktiv: number; setAktiv: (i: number) => void }) {
  return (
    <div className="flex justify-center gap-2">
      {Array.from({ length: anzahl }, (_, i) => (
        <button key={i} type="button" aria-label={`Beispiel ${i + 1}`} onClick={() => setAktiv(i)} className={`h-2.5 w-2.5 rounded-full ${i === aktiv ? 'bg-tuerkis' : 'bg-nacht/20'}`} />
      ))}
    </div>
  )
}

/* Suffixe „docken“ an den Wortstamm an. */
function Andocken({ a }: { a: Extract<GrammatikAnimation, { typ: 'andocken' }> }) {
  const [i, setI] = useState(0)
  const [phase, setPhase] = useState(0)
  const [lauf, setLauf] = useState(0)
  const b = a.beispiele[i]
  const lv = letzterVokal(b.stamm)

  useEffect(() => {
    setPhase(0)
    const timer: ReturnType<typeof setTimeout>[] = []
    timer.push(setTimeout(() => setPhase(1), 700))
    b.suffixe.forEach((_, k) => timer.push(setTimeout(() => setPhase(2 + k), 1600 + k * 900)))
    timer.push(
      setTimeout(() => {
        setPhase(2 + b.suffixe.length)
        sprich(b.stamm + b.suffixe.join(''))
      }, 1600 + b.suffixe.length * 900),
    )
    return () => timer.forEach(clearTimeout)
  }, [i, lauf, b])

  const fertig = phase >= 2 + b.suffixe.length
  return (
    <div className="rounded-3xl bg-white p-5">
      {a.hinweis && <p className="mb-4 text-center text-sm text-nacht/70">{a.hinweis}</p>}
      <div className="flex min-h-20 items-center justify-center">
        <motion.span layout className="flex rounded-xl bg-nacht px-3 py-2 text-3xl font-bold text-white">
          {[...b.stamm].map((c, k) => {
            const markiert = phase >= 1 && lv && k === lv.index
            return (
              <motion.span
                key={k}
                animate={markiert ? { scale: [1, 1.5, 1.2], y: [0, -6, 0] } : { scale: 1 }}
                className={markiert ? `${farbeFuer(lv!.vokal).text} rounded bg-white px-0.5` : ''}
              >
                {c}
              </motion.span>
            )
          })}
        </motion.span>
        {b.suffixe.map((s, k) => {
          const v = letzterVokal(s)
          return (
            <AnimatePresence key={`${i}-${k}-${lauf}`}>
              {phase >= 2 + k && (
                <motion.span
                  initial={{ x: 120, y: -30, opacity: 0, rotate: 15 }}
                  animate={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 14 }}
                  className={`-ml-0.5 rounded-xl px-2.5 py-2 text-3xl font-bold text-white ${v ? farbeFuer(v.vokal).bg : 'bg-salbei'}`}
                >
                  {s}
                </motion.span>
              )}
            </AnimatePresence>
          )
        })}
      </div>
      <div className="mt-3 min-h-14 text-center">
        {phase >= 1 && lv && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[15px]">
            Letzter Vokal: <strong className={farbeFuer(lv.vokal).text}>{lv.vokal}</strong> ({farbeFuer(lv.vokal).name})
          </motion.div>
        )}
        {fertig && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-1 text-lg">
            <strong>{b.stamm + b.suffixe.join('')}</strong> = {b.de}
          </motion.div>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <Knopf art="zweit" onClick={() => setLauf((l) => l + 1)} className="px-3 py-2 text-sm">
          ↻ Nochmal
        </Knopf>
        <Punkte anzahl={a.beispiele.length} aktiv={i} setAktiv={setI} />
        <Knopf art="zweit" onClick={() => setI((i + 1) % a.beispiele.length)} className="px-3 py-2 text-sm">
          Weiter →
        </Knopf>
      </div>
    </div>
  )
}

/* Buchstaben-Karten zum Umdrehen. */
function Buchstaben({ a }: { a: Extract<GrammatikAnimation, { typ: 'buchstaben' }> }) {
  const [offen, setOffen] = useState<Set<number>>(new Set())
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {a.buchstaben.map((b, i) => {
        const umgedreht = offen.has(i)
        return (
          <button
            key={i}
            type="button"
            onClick={() => {
              const n = new Set(offen)
              if (umgedreht) n.delete(i)
              else {
                n.add(i)
                sprich(b.beispiel)
              }
              setOffen(n)
            }}
            className="h-36 [perspective:800px]"
          >
            <motion.div
              className="relative h-full w-full [transform-style:preserve-3d]"
              animate={{ rotateY: umgedreht ? 180 : 0 }}
              transition={{ duration: 0.45 }}
            >
              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-tuerkis text-white shadow-[0_4px_0_#0b6e70] [backface-visibility:hidden]">
                <span className="text-5xl font-bold">{b.zeichen}</span>
                <span className="mt-1 text-xs opacity-80">antippen</span>
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-white p-2 text-center ring-2 ring-tuerkis [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <span className="text-sm leading-snug">{b.wie}</span>
                <span className="mt-2 text-xl font-bold text-tuerkis-dunkel">🔊 {b.beispiel}</span>
                <span className="text-xs text-nacht/60">{b.de}</span>
              </div>
            </motion.div>
          </button>
        )
      })}
    </div>
  )
}

/* Deutscher und türkischer Satzbau im Vergleich. */
function Satzbau({ a }: { a: Extract<GrammatikAnimation, { typ: 'satzbau' }> }) {
  const [i, setI] = useState(0)
  const [gezeigt, setGezeigt] = useState(false)
  const p = a.paare[i]
  useEffect(() => setGezeigt(false), [i])
  return (
    <div className="rounded-3xl bg-white p-5">
      <div className="text-xs font-semibold uppercase tracking-wide text-nacht/50">Deutsch</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {p.de.map((w, k) => {
          const weg = gezeigt && p.weg?.includes(k)
          return (
            <motion.span
              key={`${i}-${k}`}
              animate={weg ? { opacity: 0.35, scale: 0.9 } : { opacity: 1, scale: 1 }}
              transition={{ delay: weg ? 0.2 : 0 }}
              className={`rounded-xl px-3 py-1.5 text-xl font-medium ${weg ? 'bg-nacht/5 line-through' : 'bg-sand/40'}`}
            >
              {w}
            </motion.span>
          )
        })}
      </div>
      <div className="mt-5 text-xs font-semibold uppercase tracking-wide text-nacht/50">Türkisch</div>
      <div className="mt-2 flex min-h-12 flex-wrap gap-2">
        {gezeigt &&
          p.tr.map((w, k) => (
            <motion.span
              key={`${i}-${k}`}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 + k * 0.3 }}
              className="rounded-xl bg-tuerkis px-3 py-1.5 text-xl font-bold text-white"
            >
              {w}
            </motion.span>
          ))}
      </div>
      {gezeigt && p.hinweis && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 + p.tr.length * 0.3 }} className="mt-3 text-[15px] text-nacht/80">
          👉 {p.hinweis}
        </motion.p>
      )}
      <div className="mt-4 flex items-center justify-between gap-2">
        {!gezeigt ? (
          <Knopf
            onClick={() => {
              setGezeigt(true)
              sprich(p.tr.join(' '))
            }}
            className="px-3 py-2 text-sm"
          >
            Auf Türkisch zeigen
          </Knopf>
        ) : (
          <Knopf art="zweit" onClick={() => setGezeigt(false)} className="px-3 py-2 text-sm">
            ↻ Nochmal
          </Knopf>
        )}
        <Punkte anzahl={a.paare.length} aktiv={i} setAktiv={setI} />
        <Knopf art="zweit" onClick={() => setI((i + 1) % a.paare.length)} className="px-3 py-2 text-sm">
          Weiter →
        </Knopf>
      </div>
    </div>
  )
}

/* Große Vokalharmonie: Welches der vier Teilchen passt? */
const VIERFACH = [
  { vokale: 'ei', teilchen: 'mi', zeile: 'vorne', spalte: 'breit' },
  { vokale: 'öü', teilchen: 'mü', zeile: 'vorne', spalte: 'rund' },
  { vokale: 'aı', teilchen: 'mı', zeile: 'hinten', spalte: 'breit' },
  { vokale: 'ou', teilchen: 'mu', zeile: 'hinten', spalte: 'rund' },
]

function Vierfach({ a }: { a: Extract<GrammatikAnimation, { typ: 'vierfach' }> }) {
  const [i, setI] = useState(0)
  const [phase, setPhase] = useState(0)
  const [lauf, setLauf] = useState(0)
  const b = a.beispiele[i]
  const lv = letzterVokal(b.wort)
  const zelle = lv ? VIERFACH.findIndex((z) => z.vokale.includes(lv.vokal)) : -1

  useEffect(() => {
    setPhase(0)
    const t = [
      setTimeout(() => setPhase(1), 700),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => {
        setPhase(3)
        sprich(`${b.wort} ${b.teilchen}?`)
      }, 2400),
    ]
    return () => t.forEach(clearTimeout)
  }, [i, lauf, b])

  return (
    <div className="rounded-3xl bg-white p-5">
      <div className="flex min-h-20 items-center justify-center gap-3">
        <span className="flex rounded-xl bg-nacht px-3 py-2 text-3xl font-bold text-white">
          {[...b.wort].map((c, k) => {
            const markiert = phase >= 1 && lv && k === lv.index
            return (
              <motion.span key={k} animate={markiert ? { scale: [1, 1.5, 1.2], y: [0, -6, 0] } : { scale: 1 }} className={markiert ? 'rounded bg-white px-0.5 text-tuerkis' : ''}>
                {c}
              </motion.span>
            )
          })}
        </span>
        <AnimatePresence>
          {phase >= 3 && (
            <motion.span
              key={`${i}-${lauf}`}
              initial={{ y: -70, opacity: 0, scale: 0.6 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 15 }}
              className="rounded-xl bg-terra px-3 py-2 text-3xl font-bold text-white"
            >
              {b.teilchen}?
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-4 grid grid-cols-[auto_1fr_1fr] gap-2 text-center">
        <span />
        <span className="text-xs font-semibold text-nacht/60">Lippen breit</span>
        <span className="text-xs font-semibold text-nacht/60">Lippen rund 👄</span>
        {(['vorne', 'hinten'] as const).map((zeile) => (
          <div key={zeile} className="contents">
            <span className="self-center text-left text-xs font-semibold text-nacht/60">{zeile === 'vorne' ? 'vorne im Mund' : 'hinten im Mund'}</span>
            {VIERFACH.filter((z) => z.zeile === zeile).map((z) => {
              const aktiv = phase >= 2 && VIERFACH[zelle] === z
              return (
                <motion.div
                  key={z.teilchen}
                  animate={aktiv ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                  className={`rounded-2xl px-2 py-3 transition-colors ${aktiv ? 'bg-tuerkis text-white shadow-[0_4px_0_#0b6e70]' : 'bg-sand/30'}`}
                >
                  <div className="text-sm opacity-80">{[...z.vokale].join(', ')}</div>
                  <div className="text-2xl font-bold">{z.teilchen}</div>
                </motion.div>
              )
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 min-h-14 text-center">
        {phase >= 1 && lv && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[15px]">
            Letzter Vokal: <strong className="text-tuerkis">{lv.vokal}</strong>
            {phase >= 2 && zelle >= 0 && <> → <strong>{VIERFACH[zelle].teilchen}</strong></>}
          </motion.div>
        )}
        {phase >= 3 && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-1 text-lg">
            <strong>
              {b.wort} {b.teilchen}?
            </strong>{' '}
            = {b.de}
          </motion.div>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <Knopf art="zweit" onClick={() => setLauf((l) => l + 1)} className="px-3 py-2 text-sm">
          ↻ Nochmal
        </Knopf>
        <Punkte anzahl={a.beispiele.length} aktiv={i} setAktiv={setI} />
        <Knopf art="zweit" onClick={() => setI((i + 1) % a.beispiele.length)} className="px-3 py-2 text-sm">
          Weiter →
        </Knopf>
      </div>
    </div>
  )
}
