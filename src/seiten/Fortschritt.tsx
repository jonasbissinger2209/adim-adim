import { useRef, useState } from 'react'
import { Balken, Hinweisbox, Karte, Knopf, Kopfzeile, Sterne } from '../komponenten/Basis'
import { StimmenHinweis } from '../komponenten/StimmenHinweis'
import { buchFortschritt, buchFreigeschaltet, sterne } from '../logik/fortschritt'
import { buecher, kapitelVonBuch } from '../logik/inhalte'
import { exportiere, importiere, lernserie, setzeEinstellung, setzeZurueck, speicherVerfuegbar, useSpielstand } from '../logik/speicher'
import { sprich } from '../logik/sprache'
import { heute, plusTage } from '../logik/srs'

export function Fortschritt() {
  const s = useSpielstand()
  const serie = lernserie(s)
  const datei = useRef<HTMLInputElement>(null)
  const [meldung, setMeldung] = useState<string | null>(null)
  const [textImport, setTextImport] = useState<string | null>(null)
  const [loeschenFragen, setLoeschenFragen] = useState(false)
  const tage = Array.from({ length: 28 }, (_, i) => plusTage(heute(), i - 27))

  function sichern() {
    try {
      const blob = new Blob([exportiere()], { type: 'application/json' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `adim-adim-fortschritt-${heute()}.json`
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
      setMeldung('Sicherung wurde heruntergeladen. (Falls nichts passiert: „Als Text kopieren“ benutzen.)')
    } catch {
      setMeldung('Herunterladen ist hier nicht möglich – benutze „Als Text kopieren“.')
    }
  }

  async function kopieren() {
    try {
      await navigator.clipboard.writeText(exportiere())
      setMeldung('Sicherung kopiert ✓ – füge sie z. B. in eine Notiz oder E-Mail an dich selbst ein.')
    } catch {
      setMeldung('Kopieren hat nicht geklappt.')
    }
  }

  return (
    <div className="pb-28">
      <Kopfzeile titel="Fortschritt" />
      <div className="space-y-4 px-4">
        {!speicherVerfuegbar && (
          <Hinweisbox art="fehler" titel="Speichern nicht möglich">
            Dein Browser erlaubt hier kein Speichern. Dein Fortschritt geht beim Schließen verloren. Öffne die App direkt im Browser oder installiere sie.
          </Hinweisbox>
        )}
        <Karte>
          <div className="flex items-center gap-3">
            <span className="text-4xl">{serie > 0 ? '🔥' : '🌱'}</span>
            <div>
              <div className="text-2xl font-bold">
                {serie} {serie === 1 ? 'Tag' : 'Tage'} Lernserie
              </div>
              <div className="text-sm text-nacht/60">Lerne jeden Tag ein bisschen – schon 10 Minuten zählen.</div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1.5">
            {tage.map((t) => (
              <div
                key={t}
                title={t}
                className={`aspect-square rounded-md ${s.aktiveTage.includes(t) ? 'bg-tuerkis' : 'bg-nacht/8'} ${t === heute() ? 'ring-2 ring-terra' : ''}`}
              />
            ))}
          </div>
          <div className="mt-1 text-xs text-nacht/50">Die letzten 4 Wochen</div>
        </Karte>

        {buecher
          .filter((b) => buchFreigeschaltet(s, b.nummer) && kapitelVonBuch(b.nummer).length)
          .map((b) => {
            const f = buchFortschritt(s, b.nummer)
            const t = s.tests[b.nummer]
            return (
              <Karte key={b.nummer}>
                <div className="font-bold">
                  Buch {b.nummer}: {b.titel}
                </div>
                <div className="mt-2">
                  <Balken anteil={f.fertig / f.geplant} />
                </div>
                <ul className="mt-3 space-y-1.5">
                  {kapitelVonBuch(b.nummer).map((k) => (
                    <li key={k.id} className="flex items-center justify-between gap-2">
                      <span className="truncate">
                        {k.nummer}. {k.titel}
                      </span>
                      <span className="shrink-0 text-sm">
                        {s.kapitel[k.id]?.quizBest !== undefined ? (
                          <>
                            {Math.round((s.kapitel[k.id]!.quizBest ?? 0) * 100)} % <Sterne anzahl={sterne(s, k)} />
                          </>
                        ) : (
                          <span className="text-nacht/40">{s.kapitel[k.id]?.schritte.length ? 'begonnen' : '–'}</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
                {t && (
                  <div className="mt-3 rounded-xl bg-creme p-3 text-sm">
                    🏁 Abschlusstest: {Math.round(t.best * 100)} % {t.bestanden ? '– bestanden ✓' : '– noch nicht bestanden'}
                  </div>
                )}
              </Karte>
            )
          })}

        <Karte>
          <div className="mb-3 font-bold">Einstellungen</div>
          <label className="flex items-center gap-3 py-2">
            <input type="checkbox" className="h-5 w-5 accent-tuerkis" checked={s.einstellungen.langsam} onChange={(e) => setzeEinstellung('langsam', e.target.checked)} />
            🐢 Immer langsam vorlesen
          </label>
          <label className="flex items-center gap-3 py-2">
            <input
              type="checkbox"
              className="h-5 w-5 accent-tuerkis"
              checked={s.einstellungen.uebersetzungImmer}
              onChange={(e) => setzeEinstellung('uebersetzungImmer', e.target.checked)}
            />
            Übersetzungen im Lesetext immer zeigen
          </label>
          <Knopf art="zweit" className="mt-2" onClick={() => sprich('Merhaba! Türkçe öğrenmek çok güzel.', s.einstellungen.langsam)}>
            🔊 Stimme testen
          </Knopf>
          <div className="mt-3">
            <StimmenHinweis />
          </div>
        </Karte>

        <Karte>
          <div className="font-bold">Fortschritt sichern</div>
          <p className="mt-1 text-[15px] text-nacht/70">
            Dein Fortschritt ist nur auf diesem Gerät gespeichert. Mit einer Sicherungsdatei kannst du ihn auf ein anderes Gerät mitnehmen – oder wiederherstellen, falls der Browser die Daten löscht.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Knopf onClick={sichern}>Sicherung herunterladen</Knopf>
            <Knopf art="zweit" onClick={kopieren}>
              Als Text kopieren
            </Knopf>
            <Knopf art="zweit" onClick={() => datei.current?.click()}>
              Sicherungsdatei laden
            </Knopf>
            <Knopf art="leise" onClick={() => setTextImport(textImport === null ? '' : null)}>
              Text einfügen
            </Knopf>
          </div>
          {textImport !== null && (
            <div className="mt-3 space-y-2">
              <textarea
                value={textImport}
                onChange={(e) => setTextImport(e.target.value)}
                placeholder="Kopierte Sicherung hier einfügen …"
                className="h-28 w-full rounded-xl border-2 border-nacht/10 p-2 font-mono text-xs"
              />
              <Knopf
                onClick={() => {
                  const ok = importiere(textImport)
                  setMeldung(ok ? 'Sicherung wurde geladen ✓' : 'Dieser Text ist keine gültige Sicherung.')
                  if (ok) setTextImport(null)
                }}
              >
                Laden
              </Knopf>
            </div>
          )}
          <input
            ref={datei}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              setMeldung(importiere(await f.text()) ? 'Sicherung wurde geladen ✓' : 'Diese Datei ist keine gültige Sicherung.')
              e.target.value = ''
            }}
          />
          {meldung && <p className="mt-2 text-sm font-semibold text-tuerkis-dunkel">{meldung}</p>}
        </Karte>

        <Karte>
          <div className="font-bold">App aufs Handy holen</div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-nacht/80">
            <li>
              <strong>iPhone (Safari):</strong> Teilen-Symbol □↑ → „Zum Home-Bildschirm“
            </li>
            <li>
              <strong>Android (Chrome):</strong> Menü ⋮ → „App installieren“ oder „Zum Startbildschirm hinzufügen“
            </li>
          </ul>
          <p className="mt-2 text-sm text-nacht/60">Danach funktioniert die App auch ohne Internet.</p>
        </Karte>

        <div className="pt-2 text-center">
          {!loeschenFragen ? (
            <Knopf art="leise" onClick={() => setLoeschenFragen(true)}>
              Fortschritt zurücksetzen
            </Knopf>
          ) : (
            <div className="rounded-2xl bg-terra-hell p-4">
              <p className="font-semibold">Wirklich den gesamten Fortschritt löschen? Das kann nicht rückgängig gemacht werden.</p>
              <div className="mt-3 flex justify-center gap-2">
                <Knopf
                  art="gefahr"
                  onClick={() => {
                    setzeZurueck()
                    setLoeschenFragen(false)
                  }}
                >
                  Ja, löschen
                </Knopf>
                <Knopf art="zweit" onClick={() => setLoeschenFragen(false)}>
                  Abbrechen
                </Knopf>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
