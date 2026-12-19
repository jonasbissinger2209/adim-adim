// Ein Kapitel mit seinen Schritten und dem Abschluss.
import { motion } from 'framer-motion'
import { Knopf, Kopfzeile, Sterne } from '../komponenten/Basis'
import { Figur } from '../komponenten/Figur'
import { SCHRITTE, kapitelFreigeschaltet, sterne } from '../logik/fortschritt'
import { findeKapitel, kapitelVonBuch } from '../logik/inhalte'
import { geheZu } from '../logik/router'
import { erzwingeKapitel, markiereSchritt, speichereDialog, speichereQuiz, uebernimmWoerter, useSpielstand, type SchrittId } from '../logik/speicher'
import { stoppe } from '../logik/sprache'
import { Gespraech } from './Gespraech'
import { Einstieg, GrammatikSchritt, Hoeren, Lesen, QuizSchritt } from './Schritte'

export function KapitelSeite({ buch, nummer, schritt }: { buch: number; nummer: number; schritt?: string }) {
  const s = useSpielstand()
  const kapitel = findeKapitel(buch, nummer)
  if (!kapitel) {
    return (
      <div className="p-6">
        <p>Dieses Kapitel gibt es noch nicht.</p>
        <Knopf onClick={() => geheZu(`/buch/${buch}`)}>Zur Übersicht</Knopf>
      </div>
    )
  }
  if (!kapitelFreigeschaltet(s, kapitel)) {
    return (
      <div className="mx-auto max-w-lg space-y-4 p-6 text-center">
        <div className="text-5xl">🔒</div>
        <h1 className="text-2xl font-bold">Dieses Kapitel ist noch gesperrt</h1>
        <p>Schließ zuerst das vorherige Kapitel mit dem Quiz ab. Die Geschichte baut aufeinander auf – auch die Wörter.</p>
        <Knopf breit onClick={() => geheZu(`/buch/${buch}`)}>
          Zur Kapitelübersicht
        </Knopf>
        <Knopf breit art="zweit" onClick={() => erzwingeKapitel(kapitel.id)}>
          Trotzdem öffnen
        </Knopf>
      </div>
    )
  }
  const basis = `/buch/${buch}/kapitel/${nummer}`
  const aktuell = (SCHRITTE.find((x) => x.id === schritt)?.id ?? (schritt === 'fertig' ? 'fertig' : 'einstieg')) as SchrittId | 'fertig'
  const index = SCHRITTE.findIndex((x) => x.id === aktuell)
  const erledigt = s.kapitel[kapitel.id]?.schritte ?? []

  const gehe = (ziel: string) => {
    stoppe()
    geheZu(`${basis}/${ziel}`)
  }
  const weiter = () => {
    if (aktuell === 'fertig') return
    markiereSchritt(kapitel.id, aktuell)
    if (aktuell === 'lesen') uebernimmWoerter(kapitel)
    const naechster = SCHRITTE[index + 1]
    gehe(naechster ? naechster.id : 'fertig')
  }

  return (
    <div className="mx-auto min-h-dvh max-w-lg">
      <Kopfzeile
        titel={
          <span>
            <span className="text-nacht/50">{kapitel.nummer}.</span> {kapitel.titel}
          </span>
        }
        zurueck={() => {
          stoppe()
          geheZu(`/buch/${buch}`)
        }}
      />
      {aktuell !== 'fertig' && (
        <nav className="sticky top-16 z-20 flex justify-between gap-1 bg-creme/95 px-3 pb-3 backdrop-blur" aria-label="Schritte">
          {SCHRITTE.map((x) => {
            const fertig = erledigt.includes(x.id)
            const hier = x.id === aktuell
            return (
              <button key={x.id} type="button" onClick={() => gehe(x.id)} className="flex flex-1 flex-col items-center gap-1">
                <motion.span
                  animate={hier ? { scale: 1.12 } : { scale: 1 }}
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${
                    hier ? 'bg-tuerkis text-white shadow-md' : fertig ? 'bg-salbei-hell' : 'bg-white ring-1 ring-nacht/10'
                  }`}
                >
                  {fertig && !hier ? '✓' : x.symbol}
                </motion.span>
                <span className={`text-[11px] ${hier ? 'font-bold' : 'text-nacht/60'}`}>{x.titel}</span>
              </button>
            )
          })}
        </nav>
      )}
      <main key={aktuell}>
        {aktuell === 'einstieg' && <Einstieg kapitel={kapitel} weiter={weiter} />}
        {aktuell === 'lesen' && <Lesen kapitel={kapitel} weiter={weiter} />}
        {aktuell === 'hoeren' && <Hoeren kapitel={kapitel} weiter={weiter} />}
        {aktuell === 'grammatik' && <GrammatikSchritt kapitel={kapitel} weiter={weiter} />}
        {aktuell === 'quiz' && <QuizSchritt kapitel={kapitel} weiter={() => gehe('gespraech')} onErgebnis={(a) => speichereQuiz(kapitel.id, a)} />}
        {aktuell === 'gespraech' && (
          <Gespraech
            dialog={kapitel.dialog}
            onFertig={() => {
              speichereDialog(kapitel.id)
              gehe('fertig')
            }}
          />
        )}
        {aktuell === 'fertig' && <Abschluss buch={buch} nummer={nummer} />}
      </main>
    </div>
  )
}

function Abschluss({ buch, nummer }: { buch: number; nummer: number }) {
  const s = useSpielstand()
  const kapitel = findeKapitel(buch, nummer)!
  const liste = kapitelVonBuch(buch)
  const naechstes = liste.find((k) => k.nummer > nummer)
  const quizGemacht = s.kapitel[kapitel.id]?.quizBest !== undefined
  return (
    <div className="relative flex flex-col items-center overflow-hidden px-6 pt-10 pb-10 text-center">
      {['🎉', '⭐', '🌷', '🎊', '✨', '🇹🇷', '🧿', '☕'].map((e, i) => (
        <motion.span
          key={i}
          className="pointer-events-none absolute text-3xl"
          initial={{ y: 0, x: 0, opacity: 1 }}
          animate={{ y: [0, -140 - (i % 3) * 40, 60], x: (i - 3.5) * 40, opacity: [1, 1, 0], rotate: (i - 4) * 30 }}
          transition={{ duration: 2.2, delay: i * 0.05 }}
          style={{ top: 180 }}
        >
          {e}
        </motion.span>
      ))}
      <Figur id="lukas" groesse={110} hintergrund="#dbeafe" />
      <h1 className="mt-4 text-3xl font-bold">Kapitel geschafft!</h1>
      <p className="mt-1 text-lg text-nacht/70">„{kapitel.titel}“</p>
      <div className="mt-4">
        <Sterne anzahl={sterne(s, kapitel)} groesse="text-4xl" />
      </div>
      {!quizGemacht && <p className="mt-3 text-terra">Mach noch das Quiz, damit das nächste Kapitel freigeschaltet wird.</p>}
      <p className="mt-4 max-w-sm text-[15px] text-nacht/70">Die neuen Wörter sind jetzt in deinem Vokabeltrainer. Wiederhole sie morgen – dann bleiben sie hängen!</p>
      <div className="mt-8 grid w-full max-w-sm gap-3">
        {naechstes && quizGemacht && (
          <Knopf breit onClick={() => geheZu(`/buch/${buch}/kapitel/${naechstes.nummer}`)}>
            Nächstes Kapitel: {naechstes.titel} →
          </Knopf>
        )}
        {!naechstes && quizGemacht && (
          <div className="rounded-2xl bg-sand/30 p-3 text-[15px]">✍️ Das nächste Kapitel ist gerade in Arbeit – wiederhole bis dahin deine Vokabeln!</div>
        )}
        {!quizGemacht && (
          <Knopf breit onClick={() => geheZu(`/buch/${buch}/kapitel/${nummer}/quiz`)}>
            Zum Quiz
          </Knopf>
        )}
        <Knopf breit art="zweit" onClick={() => geheZu('/vokabeln')}>
          Vokabeln üben
        </Knopf>
        <Knopf breit art="leise" onClick={() => geheZu(`/buch/${buch}`)}>
          Zur Kapitelübersicht
        </Knopf>
      </div>
    </div>
  )
}
