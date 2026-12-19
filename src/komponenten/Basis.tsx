// Kleine, überall genutzte Bausteine.
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { sprich } from '../logik/sprache'
import { useSpielstand } from '../logik/speicher'

type KnopfArt = 'haupt' | 'zweit' | 'leise' | 'gefahr'

export function Knopf({
  children,
  onClick,
  art = 'haupt',
  deaktiviert,
  className = '',
  breit,
}: {
  children: ReactNode
  onClick?: () => void
  art?: KnopfArt
  deaktiviert?: boolean
  className?: string
  breit?: boolean
}) {
  const farben: Record<KnopfArt, string> = {
    haupt: 'bg-tuerkis text-white shadow-[0_4px_0_#0b6e70] active:shadow-none active:translate-y-1',
    zweit: 'bg-white text-nacht border-2 border-nacht/15 shadow-[0_4px_0_rgba(29,53,87,0.15)] active:shadow-none active:translate-y-1',
    leise: 'bg-transparent text-tuerkis-dunkel underline-offset-4 hover:underline',
    gefahr: 'bg-terra text-white shadow-[0_4px_0_#b55a42] active:shadow-none active:translate-y-1',
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={deaktiviert}
      className={`rounded-2xl px-5 py-3 font-semibold transition-transform disabled:opacity-40 disabled:shadow-none disabled:translate-y-0 ${farben[art]} ${breit ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  )
}

/** Text mit **fett** markierten Stellen. */
export function Fett({ text }: { text: string }) {
  const teile = text.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {teile.map((t, i) =>
        t.startsWith('**') ? (
          <strong key={i} className="font-bold text-tuerkis-dunkel">
            {t.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{t}</span>
        ),
      )}
    </>
  )
}

export function SprechKnopf({ text, klein, langsam, beschriftung }: { text: string; klein?: boolean; langsam?: boolean; beschriftung?: string }) {
  const { einstellungen } = useSpielstand()
  return (
    <button
      type="button"
      aria-label={`Vorlesen: ${text}`}
      onClick={(e) => {
        e.stopPropagation()
        sprich(text, langsam ?? einstellungen.langsam)
      }}
      className={`inline-flex shrink-0 items-center justify-center gap-1 rounded-full bg-tuerkis-hell text-tuerkis-dunkel active:scale-95 ${
        klein ? 'h-8 min-w-8 px-2 text-sm' : 'h-11 min-w-11 px-3 text-lg'
      }`}
    >
      {langsam ? '🐢' : '🔊'}
      {beschriftung && <span className="text-sm font-semibold">{beschriftung}</span>}
    </button>
  )
}

export function Balken({ anteil, farbe = 'bg-tuerkis', hoehe = 'h-2.5' }: { anteil: number; farbe?: string; hoehe?: string }) {
  return (
    <div className={`w-full overflow-hidden rounded-full bg-nacht/10 ${hoehe}`}>
      <motion.div
        className={`h-full rounded-full ${farbe}`}
        initial={false}
        animate={{ width: `${Math.round(Math.max(0, Math.min(1, anteil)) * 100)}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      />
    </div>
  )
}

export function Karte({ children, className = '', onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={`rounded-3xl bg-white p-4 shadow-sm ring-1 ring-nacht/5 ${onClick ? 'cursor-pointer active:scale-[0.99]' : ''} ${className}`}>
      {children}
    </div>
  )
}

export function Sterne({ anzahl, groesse = 'text-base' }: { anzahl: number; groesse?: string }) {
  return (
    <span className={groesse} aria-label={`${anzahl} von 3 Sternen`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < anzahl ? '' : 'opacity-20 grayscale'}>
          ⭐
        </span>
      ))}
    </span>
  )
}

export function Hinweisbox({ art, titel, children }: { art: 'tipp' | 'fehler' | 'info'; titel: string; children: ReactNode }) {
  const stil = {
    tipp: 'bg-sand/30 border-sand',
    fehler: 'bg-terra-hell border-terra/50',
    info: 'bg-tuerkis-hell border-tuerkis/40',
  }[art]
  const symbol = { tipp: '💡', fehler: '⚠️', info: 'ℹ️' }[art]
  return (
    <div className={`rounded-2xl border-l-4 p-4 ${stil}`}>
      <div className="mb-1 font-bold">
        {symbol} {titel}
      </div>
      <div className="text-[15px] leading-relaxed">{children}</div>
    </div>
  )
}

export function Kopfzeile({ titel, zurueck, rechts }: { titel: ReactNode; zurueck?: () => void; rechts?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 bg-creme/95 px-3 py-3 backdrop-blur">
      {zurueck && (
        <button type="button" onClick={zurueck} aria-label="Zurück" className="flex h-10 w-10 items-center justify-center rounded-full text-xl hover:bg-nacht/5">
          ←
        </button>
      )}
      <div className="min-w-0 flex-1 truncate text-lg font-bold">{titel}</div>
      {rechts}
    </header>
  )
}
