// Antippbare türkische Texte und das Wort-Fenster mit Übersetzung, Bausteinen und Audio.
import { AnimatePresence, motion } from 'framer-motion'
import { useSyncExternalStore } from 'react'
import { kapitelNachId, lexikon } from '../logik/inhalte'
import { lemmaVon, zerlege, type Eintrag } from '../logik/lexikon'
import { klein } from '../logik/text'
import { SprechKnopf } from './Basis'
import { Wortbild } from './Bilder'

/* ---- kleiner globaler Zustand: welches Wort ist gerade geöffnet? ---- */
let offen: { eintrag: Eintrag; text: string } | null = null
const hoerer = new Set<() => void>()
const abonniere = (f: () => void) => (hoerer.add(f), () => hoerer.delete(f))
export function zeigeWort(eintrag: Eintrag, text: string) {
  offen = { eintrag, text }
  hoerer.forEach((h) => h())
}
function schliesse() {
  offen = null
  hoerer.forEach((h) => h())
}

/** Ein türkischer Satz, in dem jedes Wort antippbar ist. */
export function TuerkischerText({
  text,
  neueLemmata,
  className = '',
}: {
  text: string
  neueLemmata?: Set<string>
  className?: string
}) {
  const segmente = zerlege(text, lexikon)
  return (
    <span className={className}>
      {segmente.map((s, i) => {
        if (!s.eintrag) return <span key={i}>{s.text}</span>
        const lemma = lemmaVon(s.eintrag)
        const neu = !!(lemma && neueLemmata?.has(lemma))
        return (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              zeigeWort(s.eintrag!, s.text)
            }}
            className={`rounded-md px-0.5 -mx-0.5 transition-colors hover:bg-sand/40 active:bg-sand/60 ${
              neu ? 'underline decoration-terra decoration-2 underline-offset-4 decoration-dotted' : ''
            } ${s.eintrag.art === 'unbekannt' ? 'text-red-600' : ''}`}
          >
            {s.text}
          </button>
        )
      })}
    </span>
  )
}

const TEIL_FARBEN = ['bg-nacht text-white', 'bg-terra text-white', 'bg-tuerkis text-white', 'bg-salbei text-white', 'bg-sand text-nacht']

export function WortFenster() {
  const zustand = useSyncExternalStore(abonniere, () => offen)
  return (
    <AnimatePresence>
      {zustand && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-nacht/30" onClick={schliesse} />
          <motion.div
            role="dialog"
            aria-label="Wort-Erklärung"
            className="sicher-unten relative w-full max-w-lg rounded-t-3xl bg-white p-5 shadow-2xl"
            initial={{ y: 300 }}
            animate={{ y: 0 }}
            exit={{ y: 300 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => info.offset.y > 80 && schliesse()}
          >
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-nacht/15" />
            <Inhalt eintrag={zustand.eintrag} text={zustand.text} />
            <button type="button" onClick={schliesse} className="mt-4 w-full rounded-2xl bg-nacht/5 py-3 font-semibold">
              Schließen
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Inhalt({ eintrag, text }: { eintrag: Eintrag; text: string }) {
  if (eintrag.art === 'name') {
    return (
      <div>
        <div className="flex items-center gap-3">
          <div className="text-3xl font-bold">{text}</div>
          <SprechKnopf text={text} />
        </div>
        <div className="mt-1 text-sm font-semibold uppercase tracking-wide text-nacht/50">Name</div>
        <p className="mt-2 text-lg">{eintrag.name.de}</p>
        {eintrag.endung && <p className="mt-2 text-sm text-nacht/70">Endung „-{eintrag.endung}“ – bei Namen steht vor der Endung ein Apostroph.</p>}
      </div>
    )
  }
  if (eintrag.art === 'unbekannt') {
    return <p className="text-lg">„{text}“ steht noch nicht im Wörterbuch.</p>
  }
  const lemma = lemmaVon(eintrag)!
  const grundwort = lexikon.lemmata.get(lemma)
  const kapitel = kapitelNachId(eintrag.kapitelId)
  if (eintrag.art === 'wort') {
    const w = eintrag.wort
    return (
      <div>
        <div className="flex items-start gap-4">
          {w.bild && <Wortbild name={w.bild} groesse={72} />}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <div className="text-3xl font-bold">{text}</div>
              <SprechKnopf text={text} />
              <SprechKnopf text={text} langsam klein />
            </div>
            <div className="mt-1 text-xl">{w.de}</div>
            <div className="mt-1 text-sm text-nacht/50">
              {w.wortart}
              {kapitel && ` · neu in Kapitel ${kapitel.nummer}`}
            </div>
          </div>
        </div>
        {w.eselsbruecke && <p className="mt-3 rounded-xl bg-sand/30 p-3">💡 {w.eselsbruecke}</p>}
        {w.hinweis && <p className="mt-3 rounded-xl bg-tuerkis-hell p-3">ℹ️ {w.hinweis}</p>}
      </div>
    )
  }
  const f = eintrag.form
  return (
    <div>
      <div className="flex items-center gap-2">
        <div className="text-3xl font-bold">{text}</div>
        <SprechKnopf text={text} />
        <SprechKnopf text={text} langsam klein />
      </div>
      <div className="mt-1 text-xl">{f.de}</div>
      {f.teile && f.teile.length > 1 && (
        <div className="mt-4">
          <div className="mb-2 text-sm font-semibold text-nacht/60">Bausteine</div>
          <div className="flex flex-wrap items-start gap-1">
            {f.teile.map((t, i) => (
              <motion.div
                key={i}
                className="flex flex-col items-center"
                initial={{ x: i === 0 ? 0 : 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.15 + i * 0.25, type: 'spring', stiffness: 260, damping: 18 }}
              >
                <span className={`rounded-lg px-2.5 py-1.5 text-lg font-bold ${TEIL_FARBEN[i % TEIL_FARBEN.length]}`}>
                  {i > 0 && '-'}
                  {t.t}
                </span>
                <span className="mt-1 max-w-24 text-center text-xs leading-tight text-nacht/70">{t.de}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}
      {grundwort && klein(text) !== lemma && (
        <p className="mt-4 text-[15px]">
          Grundform: <strong>{grundwort.wort.lemma}</strong> – {grundwort.wort.de}
        </p>
      )}
      {f.hinweis && <p className="mt-3 rounded-xl bg-tuerkis-hell p-3">ℹ️ {f.hinweis}</p>}
      {f.vorschau && !f.hinweis && <p className="mt-3 rounded-xl bg-sand/30 p-3">Diese Form lernst du später genauer kennen – merk sie dir einfach als festen Ausdruck.</p>}
    </div>
  )
}
