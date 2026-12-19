import { Balken, Karte, Kopfzeile, Sterne } from '../komponenten/Basis'
import { Szene } from '../komponenten/Bilder'
import { buchFortschritt, buchFreigeschaltet, kapitelAbgeschlossen, kapitelFreigeschaltet, sterne, testFreigeschaltet } from '../logik/fortschritt'
import { buecher, kapitelVonBuch, testVonBuch } from '../logik/inhalte'
import { geheZu } from '../logik/router'
import { useSpielstand } from '../logik/speicher'

export function BuchSeite({ buch }: { buch: number }) {
  const s = useSpielstand()
  const info = buecher.find((b) => b.nummer === buch)
  if (!info) return <div className="p-6">Buch nicht gefunden.</div>
  const frei = buchFreigeschaltet(s, buch)
  const liste = kapitelVonBuch(buch)
  const f = buchFortschritt(s, buch)
  const test = testVonBuch(buch)
  const testStand = s.tests[buch]
  const testFrei = testFreigeschaltet(s, buch)

  return (
    <div className="pb-28">
      <Kopfzeile titel={`Buch ${buch}`} zurueck={() => geheZu('/')} />
      <div className="space-y-4 px-4">
        <div>
          <div className="text-sm font-semibold text-terra">{info.niveau} · Ziel: ca. {info.wortziel} Wörter</div>
          <h1 className="text-3xl font-bold">{info.titel}</h1>
          <div className="text-lg text-nacht/60">{info.untertitel}</div>
          <p className="mt-2 leading-relaxed">{info.beschreibung}</p>
        </div>
        {!frei && (
          <Karte className="bg-sand/30">
            🔒 Dieses Buch wird freigeschaltet, sobald du den Abschlusstest von Buch {buch - 1} mit mindestens 70 % bestanden hast.
          </Karte>
        )}
        {frei && (
          <div>
            <Balken anteil={f.fertig / f.geplant} />
            <div className="mt-1 text-sm text-nacht/60">
              {f.fertig} von {f.geplant} Kapiteln abgeschlossen
            </div>
          </div>
        )}
        <div className="space-y-3">
          {liste.map((k) => {
            const offen = kapitelFreigeschaltet(s, k)
            const fertig = kapitelAbgeschlossen(s, k)
            const begonnen = (s.kapitel[k.id]?.schritte.length ?? 0) > 0
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => geheZu(`/buch/${buch}/kapitel/${k.nummer}`)}
                className={`flex w-full items-center gap-3 overflow-hidden rounded-3xl bg-white p-2 pr-4 text-left shadow-sm ring-1 ring-nacht/5 active:scale-[0.99] ${offen ? '' : 'opacity-55'}`}
              >
                <div className="relative w-28 shrink-0 overflow-hidden rounded-2xl">
                  <Szene name={k.szene.bild} />
                  {!offen && <div className="absolute inset-0 flex items-center justify-center bg-white/60 text-2xl">🔒</div>}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-nacht/50">Kapitel {k.nummer}</div>
                  <div className="truncate text-lg font-bold">{k.titel}</div>
                  <div className="truncate text-sm text-nacht/60">{k.untertitel}</div>
                  <div className="mt-1 text-sm">
                    {fertig ? <Sterne anzahl={sterne(s, k)} /> : begonnen ? <span className="text-tuerkis-dunkel">▶ begonnen</span> : offen ? <span className="text-tuerkis-dunkel">Neu</span> : null}
                  </div>
                </div>
              </button>
            )
          })}
          {f.geplant > liste.length && (
            <div className="rounded-3xl border-2 border-dashed border-nacht/15 p-4 text-center text-nacht/50">
              Kapitel {liste.length + 1}–{f.geplant} folgen bald ✍️
            </div>
          )}
        </div>
        {test && frei && (
          <Karte className={testStand?.bestanden ? 'bg-salbei-hell' : ''}>
            <div className="flex items-center gap-3">
              <span className="text-3xl">🏁</span>
              <div className="flex-1">
                <div className="font-bold">{test.titel}</div>
                <div className="text-sm text-nacht/70">
                  {testStand
                    ? `Bestes Ergebnis: ${Math.round(testStand.best * 100)} % ${testStand.bestanden ? '– bestanden ✓' : ''}`
                    : testFrei
                      ? 'Lesen, Hören, Wortschatz, Grammatik und Gespräch'
                      : 'Wird freigeschaltet, wenn alle Kapitel abgeschlossen sind'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => geheZu(`/buch/${buch}/test`)}
              className={`mt-3 w-full rounded-2xl py-3 font-bold ${testFrei ? 'bg-tuerkis text-white' : 'bg-nacht/5 text-nacht/60'}`}
            >
              {testFrei ? (testStand ? 'Test wiederholen' : 'Test starten') : 'Trotzdem ansehen'}
            </button>
          </Karte>
        )}
      </div>
    </div>
  )
}
