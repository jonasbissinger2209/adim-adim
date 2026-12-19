import { motion } from 'framer-motion'
import { useState } from 'react'
import { Balken, Hinweisbox, Karte, Knopf, Kopfzeile, SprechKnopf } from '../komponenten/Basis'
import { TuerkischerText } from '../komponenten/Wort'
import { buecher, testVonBuch } from '../logik/inhalte'
import { geheZu } from '../logik/router'
import { speichereTest } from '../logik/speicher'
import { QuizLauf } from '../uebungen/Uebungen'

const SYMBOL: Record<string, string> = { lesen: '📖', hoeren: '🎧', wortschatz: '🔤', grammatik: '🧩', dialog: '💬' }
const EMPFEHLUNG: Record<string, string> = {
  lesen: 'Lies die Texte der Kapitel noch einmal und tippe unbekannte Wörter an.',
  hoeren: 'Nutze den Schritt „Hören“ – erst mit Text, dann mit „Text verstecken“.',
  wortschatz: 'Wiederhole deine Wörter im Vokabeltrainer („Trotzdem üben“).',
  grammatik: 'Schau dir die Grammatik-Erklärungen und Animationen noch einmal an.',
  dialog: 'Spiel die Gespräche am Ende der Kapitel noch einmal durch.',
}

export function Abschlusstest({ buch }: { buch: number }) {
  const test = testVonBuch(buch)
  const [phase, setPhase] = useState<'start' | number | 'ende'>('start')
  const [ergebnisse, setErgebnisse] = useState<Record<string, boolean[]>>({})
  const [textOffen, setTextOffen] = useState(true)

  if (!test) return <div className="p-6">Für dieses Buch gibt es noch keinen Abschlusstest.</div>
  const zurueck = () => geheZu(`/buch/${buch}`)

  if (phase === 'start') {
    return (
      <div className="mx-auto max-w-lg pb-10">
        <Kopfzeile titel={test.titel} zurueck={zurueck} />
        <div className="space-y-4 px-4">
          <div className="text-center text-6xl">🏁</div>
          <p className="text-lg">Der Test prüft alles, was du in diesem Buch gelernt hast – in fünf Bereichen:</p>
          <div className="grid gap-2">
            {test.bereiche.map((b) => (
              <div key={b.id} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3">
                <span className="text-2xl">{SYMBOL[b.id]}</span>
                <span className="flex-1 font-semibold">{b.titel}</span>
                <span className="text-sm text-nacht/50">{b.uebungen.length} Aufgaben</span>
              </div>
            ))}
          </div>
          <Hinweisbox art="info" titel="Bestehen">
            Ab {Math.round(test.bestehenAb * 100)} % richtiger Antworten hast du bestanden
            {buecher.some((b) => b.nummer === buch + 1) && <> – und Buch {buch + 1} wird freigeschaltet</>}. Du kannst den Test so oft wiederholen, wie du möchtest.
          </Hinweisbox>
          {test.vorlaeufig && test.hinweis && (
            <Hinweisbox art="fehler" titel="Vorläufig">
              {test.hinweis}
            </Hinweisbox>
          )}
          <Knopf breit onClick={() => setPhase(0)}>
            Test starten
          </Knopf>
        </div>
      </div>
    )
  }

  if (typeof phase === 'number') {
    const b = test.bereiche[phase]
    return (
      <div className="mx-auto max-w-lg">
        <Kopfzeile titel={`${SYMBOL[b.id]} ${b.titel}`} zurueck={zurueck} rechts={<span className="text-sm text-nacht/50">Teil {phase + 1}/{test.bereiche.length}</span>} />
        <QuizLauf
          key={phase}
          uebungen={b.uebungen}
          kopf={
            b.lesetext && (
              <div className="mx-4 mb-2 rounded-2xl bg-white p-4">
                <button type="button" onClick={() => setTextOffen(!textOffen)} className="flex w-full justify-between font-semibold">
                  <span>Lesetext</span>
                  <span>{textOffen ? '▲' : '▼'}</span>
                </button>
                {textOffen && (
                  <div className="mt-2 space-y-2 text-lg leading-relaxed">
                    {b.lesetext.map((s, i) => (
                      <p key={i} className="flex items-start gap-2">
                        <SprechKnopf text={s.tr} klein />
                        <TuerkischerText text={s.tr} />
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )
          }
          onFertig={(e) => {
            const neu = { ...ergebnisse, [b.id]: e }
            setErgebnisse(neu)
            if (phase + 1 < test.bereiche.length) setPhase(phase + 1)
            else {
              const alle = Object.values(neu).flat()
              const anteil = alle.filter(Boolean).length / alle.length
              const bereiche = Object.fromEntries(Object.entries(neu).map(([k, v]) => [k, v.filter(Boolean).length / v.length]))
              speichereTest(buch, { best: anteil, bereiche, bestanden: anteil >= test.bestehenAb })
              setPhase('ende')
            }
          }}
        />
      </div>
    )
  }

  const alle = Object.values(ergebnisse).flat()
  const anteil = alle.filter(Boolean).length / alle.length
  const bestanden = anteil >= test.bestehenAb
  return (
    <div className="mx-auto max-w-lg pb-10">
      <Kopfzeile titel="Auswertung" zurueck={zurueck} />
      <div className="space-y-4 px-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
          <div className="text-6xl">{bestanden ? '🏆' : '💪'}</div>
          <div className="mt-2 text-5xl font-bold text-tuerkis">{Math.round(anteil * 100)} %</div>
          <div className="mt-1 text-xl font-bold">{bestanden ? 'Bestanden! Tebrikler! 🎉' : 'Noch nicht bestanden'}</div>
          {bestanden && !test.vorlaeufig && buecher.some((b) => b.nummer === buch + 1) && <p className="mt-1">Buch {buch + 1} ist jetzt freigeschaltet.</p>}
          {bestanden && test.vorlaeufig && <p className="mt-1">Das war der Probetest. Buch {buch + 1} wird mit dem endgültigen Abschlusstest freigeschaltet.</p>}
          {!bestanden && <p className="mt-1">Du brauchst {Math.round(test.bestehenAb * 100)} %. Schau dir die Tipps unten an und versuch es noch einmal.</p>}
        </motion.div>
        <Karte>
          <div className="mb-3 font-bold">Ergebnis pro Bereich</div>
          <div className="space-y-3">
            {test.bereiche.map((b) => {
              const e = ergebnisse[b.id] ?? []
              const a = e.length ? e.filter(Boolean).length / e.length : 0
              return (
                <div key={b.id}>
                  <div className="mb-1 flex justify-between text-[15px]">
                    <span>
                      {SYMBOL[b.id]} {b.titel}
                    </span>
                    <span className="font-semibold">
                      {e.filter(Boolean).length}/{e.length}
                    </span>
                  </div>
                  <Balken anteil={a} farbe={a >= test.bestehenAb ? 'bg-salbei' : 'bg-terra'} />
                  {a < test.bestehenAb && <div className="mt-1 text-sm text-nacht/70">💡 {EMPFEHLUNG[b.id]}</div>}
                </div>
              )
            })}
          </div>
        </Karte>
        <Knopf breit onClick={zurueck}>
          Zurück zum Buch
        </Knopf>
        <Knopf
          breit
          art="zweit"
          onClick={() => {
            setErgebnisse({})
            setPhase('start')
          }}
        >
          Test wiederholen
        </Knopf>
      </div>
    </div>
  )
}
