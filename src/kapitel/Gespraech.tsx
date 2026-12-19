// Simuliertes Gespräch mit einer Figur – Antworten auswählen oder selbst eintippen.
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Knopf, SprechKnopf } from '../komponenten/Basis'
import { Figur } from '../komponenten/Figur'
import { TuerkischerText } from '../komponenten/Wort'
import { figur } from '../logik/inhalte'
import { sprich } from '../logik/sprache'
import { ohneSonderzeichen, vergleichsform, mische } from '../logik/text'
import type { Dialog, DialogAntwort } from '../typen/inhalt'

type Nachricht =
  | { von: 'figur'; tr: string; de: string }
  | { von: 'ich'; tr: string; bewertung?: DialogAntwort['bewertung'] }
  | { von: 'hinweis'; text: string; art: 'gut' | 'geht' | 'falsch' }

export function Gespraech({ dialog, onFertig }: { dialog: Dialog; onFertig: (punkte: { gut: number; geht: number; falsch: number }) => void }) {
  const f = figur(dialog.figur)
  const [knotenId, setKnotenId] = useState(dialog.start)
  const [verlauf, setVerlauf] = useState<Nachricht[]>([])
  const [modus, setModus] = useState<'auswahl' | 'tippen'>('auswahl')
  const [eingabe, setEingabe] = useState('')
  const [wartet, setWartet] = useState(true)
  const [punkte, setPunkte] = useState({ gut: 0, geht: 0, falsch: 0 })
  const ende = useRef<HTMLDivElement>(null)
  const knoten = dialog.knoten[knotenId]
  const antworten = useMemo(() => mische(knoten.antworten ?? []), [knoten])

  // Figur spricht, wenn ein neuer Knoten erreicht wird
  useEffect(() => {
    setWartet(true)
    const t = setTimeout(() => {
      setVerlauf((v) => [...v, { von: 'figur', tr: knoten.sagt, de: knoten.de }])
      sprich(knoten.sagt)
      setWartet(false)
    }, 700)
    return () => clearTimeout(t)
  }, [knotenId, knoten])

  useEffect(() => {
    ende.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [verlauf, wartet])

  function antworte(tr: string, bewertung: DialogAntwort['bewertung'], weiter: string, rueckmeldung?: string) {
    const neu: Nachricht[] = [{ von: 'ich', tr, bewertung }]
    if (rueckmeldung) neu.push({ von: 'hinweis', text: rueckmeldung, art: bewertung })
    else if (bewertung === 'falsch') neu.push({ von: 'hinweis', text: 'Das passt hier nicht. Versuch es noch einmal!', art: 'falsch' })
    setVerlauf((v) => [...v, ...neu])
    setPunkte((p) => ({ ...p, [bewertung]: p[bewertung] + 1 }))
    if (bewertung === 'falsch') return
    if (weiter === knotenId) return
    setKnotenId(weiter)
  }

  function sendeEingabe() {
    const e = knoten.eingabe
    if (!e || !eingabe.trim()) return
    const text = eingabe.trim()
    const v = vergleichsform(text)
    const akzeptiert = e.akzeptiert.map(vergleichsform)
    setEingabe('')
    if (akzeptiert.includes(v)) return antworte(text, 'gut', e.weiter)
    const locker = akzeptiert.find((a) => ohneSonderzeichen(a) === ohneSonderzeichen(v))
    if (locker) return antworte(text, 'gut', e.weiter, `Fast perfekt! Mit allen Sonderzeichen schreibt man: „${locker}“.`)
    // passt die Eingabe zu einer vorgegebenen Antwort?
    const passend = (knoten.antworten ?? []).find((a) => ohneSonderzeichen(vergleichsform(a.tr)) === ohneSonderzeichen(v))
    if (passend) return antworte(text, passend.bewertung, passend.weiter, passend.rueckmeldung)
    setVerlauf((h) => [...h, { von: 'ich', tr: text, bewertung: 'falsch' }, { von: 'hinweis', text: `Das verstehe ich leider nicht. 💡 ${e.hilfe}`, art: 'falsch' }])
    setPunkte((p) => ({ ...p, falsch: p.falsch + 1 }))
  }

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <div className="mx-4 mb-3 flex items-center gap-3 rounded-2xl bg-white p-3">
        <Figur id={dialog.figur} groesse={52} hintergrund={f?.farbe} />
        <div>
          <div className="font-bold">Gespräch mit {f?.name}</div>
          <div className="text-sm text-nacht/70">{dialog.situation}</div>
        </div>
      </div>
      <div className="flex-1 space-y-3 px-4 pb-64">
        {verlauf.map((n, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {n.von === 'figur' && <FigurNachricht n={n} farbe={f?.farbe} figurId={dialog.figur} />}
            {n.von === 'ich' && (
              <div className="flex justify-end">
                <div className={`max-w-[80%] rounded-2xl rounded-tr-sm px-4 py-2.5 text-lg text-white ${n.bewertung === 'falsch' ? 'bg-terra' : 'bg-tuerkis'}`}>{n.tr}</div>
              </div>
            )}
            {n.von === 'hinweis' && (
              <div className={`mx-auto max-w-[90%] rounded-xl px-3 py-2 text-center text-[15px] ${n.art === 'falsch' ? 'bg-terra-hell' : n.art === 'geht' ? 'bg-sand/40' : 'bg-salbei-hell'}`}>
                {n.art === 'falsch' ? '🤔 ' : n.art === 'geht' ? '👍 ' : '🌟 '}
                {n.text}
              </div>
            )}
          </motion.div>
        ))}
        {wartet && (
          <div className="flex items-center gap-2 pl-2 text-nacht/40">
            <motion.span animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.2, repeat: Infinity }}>
              ● ● ●
            </motion.span>
          </div>
        )}
        <div ref={ende} className="scroll-mb-72" />
      </div>

      <div className="sicher-unten fixed inset-x-0 bottom-0 z-30 border-t border-nacht/10 bg-creme/97 backdrop-blur">
        <div className="mx-auto max-w-lg px-4 pt-3 pb-4">
          <AnimatePresence mode="wait">
            {!wartet && knoten.ende && (
              <motion.div key="ende" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <Knopf breit onClick={() => onFertig(punkte)}>
                  Gespräch beenden ✓
                </Knopf>
              </motion.div>
            )}
            {!wartet && !knoten.ende && (
              <motion.div key={knotenId + modus} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                {knoten.eingabe && (
                  <div className="mb-2 flex rounded-xl bg-nacht/5 p-1 text-sm font-semibold">
                    {(['auswahl', 'tippen'] as const).map((m) => (
                      <button key={m} type="button" onClick={() => setModus(m)} className={`flex-1 rounded-lg py-1.5 ${modus === m ? 'bg-white shadow-sm' : 'text-nacht/60'}`}>
                        {m === 'auswahl' ? 'Antwort auswählen' : '⌨️ Selbst schreiben'}
                      </button>
                    ))}
                  </div>
                )}
                {(modus === 'auswahl' || !knoten.eingabe) && (
                  <div className="grid gap-2">
                    {antworten.map((a, i) => (
                      <motion.button
                        key={i}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => antworte(a.tr, a.bewertung, a.weiter, a.rueckmeldung)}
                        className="rounded-2xl border-2 border-nacht/10 bg-white px-4 py-3 text-left text-lg"
                      >
                        {a.tr}
                      </motion.button>
                    ))}
                  </div>
                )}
                {modus === 'tippen' && knoten.eingabe && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      sendeEingabe()
                    }}
                    className="flex gap-2"
                  >
                    <input
                      autoFocus
                      value={eingabe}
                      onChange={(e) => setEingabe(e.target.value)}
                      lang="tr"
                      autoCapitalize="off"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder="Auf Türkisch antworten …"
                      className="min-w-0 flex-1 rounded-2xl border-2 border-nacht/15 bg-white px-4 py-3 text-lg outline-none focus:border-tuerkis"
                    />
                    <Knopf onClick={sendeEingabe}>Senden</Knopf>
                  </form>
                )}
                {modus === 'tippen' && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {['ş', 'ç', 'ğ', 'ı', 'İ', 'ö', 'ü'].map((z) => (
                      <button key={z} type="button" onClick={() => setEingabe((t) => t + z)} className="h-9 w-9 rounded-lg bg-white text-lg font-bold shadow-sm">
                        {z}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

function FigurNachricht({ n, farbe, figurId }: { n: { tr: string; de: string }; farbe?: string; figurId: string }) {
  const [de, setDe] = useState(false)
  return (
    <div className="flex items-start gap-2">
      <Figur id={figurId} groesse={36} hintergrund={farbe} />
      <div className="max-w-[80%] rounded-2xl rounded-tl-sm px-4 py-2.5" style={{ background: farbe ?? '#fff' }}>
        <div className="text-lg">
          <TuerkischerText text={n.tr} />
        </div>
        <div className="mt-1 flex items-center gap-2">
          <SprechKnopf text={n.tr} klein />
          <button type="button" onClick={() => setDe(!de)} className="rounded-full bg-white/70 px-2.5 py-1 text-sm">
            DE
          </button>
        </div>
        {de && <div className="mt-1 text-[15px] text-nacht/70">{n.de}</div>}
      </div>
    </div>
  )
}
