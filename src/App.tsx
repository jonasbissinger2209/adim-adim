import { MotionConfig } from 'framer-motion'
import { WortFenster } from './komponenten/Wort'
import { KapitelSeite } from './kapitel/KapitelSeite'
import { geheZu, usePfad } from './logik/router'
import { useSpielstand } from './logik/speicher'
import { istFaellig } from './logik/srs'
import { Abschlusstest } from './seiten/Abschlusstest'
import { BuchSeite } from './seiten/BuchSeite'
import { Fortschritt } from './seiten/Fortschritt'
import { Start } from './seiten/Start'
import { Vokabeln, Woerter } from './seiten/Vokabeln'

const TABS = [
  { pfad: '', titel: 'Lernen', symbol: '📚' },
  { pfad: 'vokabeln', titel: 'Vokabeln', symbol: '🃏' },
  { pfad: 'woerter', titel: 'Wörter', symbol: '🔤' },
  { pfad: 'fortschritt', titel: 'Fortschritt', symbol: '📈' },
]

function Navigation({ aktiv }: { aktiv: string }) {
  const s = useSpielstand()
  const faellig = Object.values(s.karten).filter(istFaellig).length
  return (
    <nav className="sicher-unten fixed inset-x-0 bottom-0 z-40 border-t border-nacht/10 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-lg">
        {TABS.map((t) => (
          <button
            key={t.pfad}
            type="button"
            onClick={() => geheZu('/' + t.pfad)}
            className={`relative flex flex-1 flex-col items-center gap-0.5 py-2 text-xs ${aktiv === t.pfad ? 'font-bold text-tuerkis-dunkel' : 'text-nacht/60'}`}
          >
            <span className={`text-2xl transition-transform ${aktiv === t.pfad ? 'scale-110' : ''}`}>{t.symbol}</span>
            {t.titel}
            {t.pfad === 'vokabeln' && faellig > 0 && (
              <span className="absolute right-[22%] top-1 rounded-full bg-terra px-1.5 text-[10px] font-bold text-white">{faellig}</span>
            )}
          </button>
        ))}
      </div>
    </nav>
  )
}

export default function App() {
  const pfad = usePfad()
  let seite
  let tab: string | null = null
  if (pfad[0] === 'buch' && pfad[2] === 'kapitel') {
    seite = <KapitelSeite key={pfad.slice(0, 4).join('/')} buch={Number(pfad[1])} nummer={Number(pfad[3])} schritt={pfad[4]} />
  } else if (pfad[0] === 'buch' && pfad[2] === 'test') {
    seite = <Abschlusstest key={pfad[1]} buch={Number(pfad[1])} />
  } else if (pfad[0] === 'buch') {
    seite = <BuchSeite buch={Number(pfad[1])} />
    tab = ''
  } else if (pfad[0] === 'vokabeln') {
    seite = <Vokabeln />
    tab = 'vokabeln'
  } else if (pfad[0] === 'woerter') {
    seite = <Woerter />
    tab = 'woerter'
  } else if (pfad[0] === 'fortschritt') {
    seite = <Fortschritt />
    tab = 'fortschritt'
  } else {
    seite = <Start />
    tab = ''
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto min-h-dvh max-w-lg">{seite}</div>
      {tab !== null && <Navigation aktiv={tab} />}
      <WortFenster />
    </MotionConfig>
  )
}
