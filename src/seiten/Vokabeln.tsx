import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { Balken, Karte, Knopf, Kopfzeile, SprechKnopf } from '../komponenten/Basis'
import { Wortbild } from '../komponenten/Bilder'
import { TuerkischerText } from '../komponenten/Wort'
import { alleKapitel, kapitelNachId, lexikon } from '../logik/inhalte'
import { lemmaVon, zerlege } from '../logik/lexikon'
import { geheZu } from '../logik/router'
import { bewerteKarte, useSpielstand } from '../logik/speicher'
import { sprich } from '../logik/sprache'
import { heute, istFaellig, stufe, type Bewertung } from '../logik/srs'
import { klein, mische } from '../logik/text'

/** Erster Beispielsatz aus der Geschichte, in dem ein Wort vorkommt. */
let beispielCache: Map<string, { tr: string; de: string }> | null = null
function beispiel(lemma: string) {
  if (!beispielCache) {
    beispielCache = new Map()
    for (const k of alleKapitel)
      for (const s of k.text)
        for (const seg of zerlege(s.tr, lexikon)) {
          const l = seg.eintrag && lemmaVon(seg.eintrag)
          if (l && !beispielCache.has(l)) beispielCache.set(l, s)
        }
  }
  return beispielCache.get(lemma)
}

export function Vokabeln() {
  const s = useSpielstand()
  const alle = Object.values(s.karten)
  const faellig = alle.filter(istFaellig)
  const [sitzung, setSitzung] = useState<string[] | null>(null)

  if (sitzung) return <Sitzung ids={sitzung} beenden={() => setSitzung(null)} />

  const naechste = alle.filter((k) => !istFaellig(k)).sort((a, b) => a.faellig.localeCompare(b.faellig))[0]
  const zahlen = { neu: 0, lernend: 0, sicher: 0 }
  alle.forEach((k) => zahlen[stufe(k)]++)

  return (
    <div className="pb-28">
      <Kopfzeile titel="Vokabeltrainer" />
      <div className="space-y-4 px-4">
        {alle.length === 0 ? (
          <Karte>
            <p className="text-lg">Noch keine Wörter hier.</p>
            <p className="mt-1 text-nacht/70">Sobald du den Lesetext eines Kapitels abgeschlossen hast, landen alle neuen Wörter automatisch in deinem Trainer.</p>
            <Knopf className="mt-4" onClick={() => geheZu('/')}>
              Zum ersten Kapitel
            </Knopf>
          </Karte>
        ) : (
          <>
            <Karte className="text-center">
              <div className="text-5xl font-bold text-tuerkis">{faellig.length}</div>
              <div className="text-nacht/70">{faellig.length === 1 ? 'Wort ist heute dran' : 'Wörter sind heute dran'}</div>
              {faellig.length > 0 ? (
                <Knopf breit className="mt-4" onClick={() => setSitzung(mische(faellig).slice(0, 20).map((k) => k.id))}>
                  Jetzt wiederholen ({Math.min(20, faellig.length)})
                </Knopf>
              ) : (
                <>
                  <p className="mt-3">Alles erledigt! 🎉 {naechste && <>Nächste Wiederholung: {datumText(naechste.faellig)}.</>}</p>
                  <Knopf breit art="zweit" className="mt-4" onClick={() => setSitzung(mische(alle).slice(0, 10).map((k) => k.id))}>
                    Trotzdem üben (10 Wörter)
                  </Knopf>
                </>
              )}
            </Karte>
            <div className="grid grid-cols-3 gap-3 text-center">
              {(
                [
                  ['neu', 'Neu', 'bg-sand/40'],
                  ['lernend', 'Am Lernen', 'bg-tuerkis-hell'],
                  ['sicher', 'Sicher', 'bg-salbei-hell'],
                ] as const
              ).map(([k, t, c]) => (
                <div key={k} className={`rounded-2xl p-3 ${c}`}>
                  <div className="text-2xl font-bold">{zahlen[k]}</div>
                  <div className="text-sm">{t}</div>
                </div>
              ))}
            </div>
            <Karte>
              <div className="font-bold">So funktioniert's</div>
              <p className="mt-1 text-[15px] leading-relaxed text-nacht/80">
                Jedes Wort kommt wieder, kurz bevor du es vergessen würdest: Wusstest du es, wird der Abstand größer (1 Tag → 3 Tage → 1 Woche → 2 Wochen → 1 Monat …). Wusstest du es nicht, kommt es bald wieder.
              </p>
            </Karte>
            <Knopf breit art="zweit" onClick={() => geheZu('/woerter')}>
              Alle meine Wörter ansehen
            </Knopf>
          </>
        )}
      </div>
    </div>
  )
}

function datumText(d: string) {
  const [j, m, t] = d.split('-').map(Number)
  const diff = Math.round((new Date(j, m - 1, t).getTime() - new Date(heute() + 'T00:00').getTime()) / 86400000)
  if (diff === 1) return 'morgen'
  if (diff < 7) return `in ${diff} Tagen`
  return `am ${t}.${m}.`
}

function Sitzung({ ids, beenden }: { ids: string[]; beenden: () => void }) {
  const s = useSpielstand()
  const [warteschlange, setWarteschlange] = useState(ids)
  const [umgedreht, setUmgedreht] = useState(false)
  const [geschafft, setGeschafft] = useState(0)
  const id = warteschlange[0]
  const karte = id ? s.karten[id] : undefined
  const eintrag = id ? lexikon.lemmata.get(id) : undefined
  // Ab Fach 2 wird manchmal andersherum gefragt (Deutsch → Türkisch)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const umgekehrt = useMemo(() => !!karte && karte.fach >= 2 && Math.random() < 0.5, [id])

  if (!id || !karte || !eintrag) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-creme px-6 text-center">
        <div className="text-6xl">🎉</div>
        <h1 className="mt-4 text-2xl font-bold">Geschafft!</h1>
        <p className="mt-2 text-lg">{geschafft} Wörter wiederholt.</p>
        <Knopf className="mt-8" onClick={beenden}>
          Zurück
        </Knopf>
      </div>
    )
  }

  const w = eintrag.wort
  const bsp = beispiel(id)
  const kap = kapitelNachId(karte.kapitelId)

  function bewerten(b: Bewertung) {
    bewerteKarte(id, b)
    setUmgedreht(false)
    if (b === 'nicht') setWarteschlange((q) => [...q.slice(1), id])
    else {
      setGeschafft((g) => g + 1)
      setWarteschlange((q) => q.slice(1))
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-creme">
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col">
      <Kopfzeile titel="Wiederholen" zurueck={beenden} />
      <div className="px-4">
        <Balken anteil={geschafft / ids.length} />
      </div>
      <div className="flex flex-1 flex-col px-4 pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={id + warteschlange.length}
            initial={{ x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -60, opacity: 0 }}
            className="flex flex-1 flex-col rounded-3xl bg-white p-6 text-center shadow-sm"
            onClick={() => {
              if (!umgedreht) {
                setUmgedreht(true)
                sprich(w.lemma)
              }
            }}
          >
            <div className="text-sm text-nacht/50">{umgekehrt ? 'Wie heißt das auf Türkisch?' : 'Was bedeutet das?'}</div>
            <div className="flex flex-1 flex-col items-center justify-center gap-3">
              {(umgedreht || umgekehrt) && w.bild && <Wortbild name={w.bild} groesse={96} />}
              <div className="text-4xl font-bold">{umgekehrt ? w.de : w.lemma}</div>
              {!umgekehrt && <SprechKnopf text={w.lemma} />}
              {umgedreht && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-2 w-full space-y-3">
                  <div className="h-px bg-nacht/10" />
                  <div className="text-3xl font-semibold text-tuerkis-dunkel">{umgekehrt ? w.lemma : w.de}</div>
                  {umgekehrt && <SprechKnopf text={w.lemma} />}
                  {w.eselsbruecke && <p className="rounded-xl bg-sand/30 p-2 text-[15px]">💡 {w.eselsbruecke}</p>}
                  {bsp && (
                    <div className="rounded-xl bg-creme p-3 text-left">
                      <div className="text-lg">
                        <TuerkischerText text={bsp.tr} />
                      </div>
                      <div className="text-sm text-nacht/60">{bsp.de}</div>
                    </div>
                  )}
                  {kap && <div className="text-xs text-nacht/40">aus Kapitel {kap.nummer}: {kap.titel}</div>}
                </motion.div>
              )}
            </div>
            {!umgedreht && <div className="text-nacht/50">Antippen zum Aufdecken</div>}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="sicher-unten grid grid-cols-3 gap-2 p-4">
        {umgedreht ? (
          <>
            <button type="button" onClick={() => bewerten('nicht')} className="rounded-2xl bg-terra-hell py-4 font-semibold">
              😕
              <br />
              Wusste ich nicht
            </button>
            <button type="button" onClick={() => bewerten('unsicher')} className="rounded-2xl bg-sand/50 py-4 font-semibold">
              🤔
              <br />
              Unsicher
            </button>
            <button type="button" onClick={() => bewerten('gewusst')} className="rounded-2xl bg-salbei-hell py-4 font-semibold">
              😊
              <br />
              Wusste ich
            </button>
          </>
        ) : (
          <div className="col-span-3">
            <Knopf breit onClick={() => (setUmgedreht(true), sprich(w.lemma))}>
              Aufdecken
            </Knopf>
          </div>
        )}
      </div>
    </div>
    </div>
  )
}

export function Woerter() {
  const s = useSpielstand()
  const [suche, setSuche] = useState('')
  const q = klein(suche.trim())
  const kapitel = alleKapitel.filter((k) => k.neueWoerter.some((w) => s.karten[klein(w.lemma)]))
  const anzahl = Object.keys(s.karten).length
  const sicher = Object.values(s.karten).filter((k) => stufe(k) === 'sicher').length
  const punkt = { neu: 'bg-sand', lernend: 'bg-tuerkis', sicher: 'bg-salbei' }

  return (
    <div className="pb-28">
      <Kopfzeile titel="Meine Wörter" />
      <div className="space-y-4 px-4">
        <Karte className="flex items-center justify-around text-center">
          <div>
            <div className="text-3xl font-bold text-tuerkis">{anzahl}</div>
            <div className="text-sm text-nacht/70">bekannte Wörter</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-salbei">{sicher}</div>
            <div className="text-sm text-nacht/70">davon sicher</div>
          </div>
        </Karte>
        <input
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder="Suchen (Türkisch oder Deutsch) …"
          className="w-full rounded-2xl border-2 border-nacht/10 bg-white px-4 py-3 outline-none focus:border-tuerkis"
        />
        <div className="flex gap-4 text-sm text-nacht/70">
          <span>
            <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-sand" />
            neu
          </span>
          <span>
            <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-tuerkis" />
            am Lernen
          </span>
          <span>
            <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-salbei" />
            sicher
          </span>
        </div>
        {anzahl === 0 && <p className="text-nacht/60">Noch keine Wörter – lies dein erstes Kapitel!</p>}
        {kapitel.map((k) => {
          const woerter = k.neueWoerter.filter((w) => s.karten[klein(w.lemma)] && (!q || klein(w.lemma).includes(q) || klein(w.de).includes(q)))
          if (!woerter.length) return null
          return (
            <Karte key={k.id}>
              <div className="mb-2 text-sm font-semibold text-nacht/50">
                Buch {k.buch} · Kapitel {k.nummer}: {k.titel}
              </div>
              <ul>
                {woerter.map((w) => (
                  <li key={w.lemma} className="flex items-center gap-3 border-b border-nacht/5 py-2 last:border-0">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${punkt[stufe(s.karten[klein(w.lemma)])]}`} />
                    <span className="font-bold">{w.lemma}</span>
                    <span className="flex-1 text-nacht/70">{w.de}</span>
                    <SprechKnopf text={w.lemma} klein />
                  </li>
                ))}
              </ul>
            </Karte>
          )
        })}
      </div>
    </div>
  )
}
