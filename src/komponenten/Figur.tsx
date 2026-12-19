// Einheitliche Figuren-Porträts (flacher, freundlicher Stil).
type Stil = {
  haut: string
  haar: string
  frisur: 'kurz' | 'lang' | 'dutt' | 'wuschel' | 'locken' | 'tuch' | 'glatze'
  shirt: string
  bart?: boolean
  brille?: boolean
  tuch?: string
}

const STILE: Record<string, Stil> = {
  lukas: { haut: '#f6d5b5', haar: '#e2b04a', frisur: 'kurz', shirt: '#3b82c4' },
  elif: { haut: '#e8b98f', haar: '#4a2c2a', frisur: 'lang', shirt: '#e07a5f' },
  mehmet: { haut: '#d9a06b', haar: '#3d3d3d', frisur: 'kurz', shirt: '#81b29a', bart: true, brille: true },
  ayse: { haut: '#e3a873', haar: '#2f1d1a', frisur: 'dutt', shirt: '#0f8b8d' },
  can: { haut: '#e0ac69', haar: '#1f1a17', frisur: 'wuschel', shirt: '#f4c430' },
  fatma: { haut: '#d9a06b', haar: '#d1d5db', frisur: 'tuch', shirt: '#7c5aa6', brille: true, tuch: '#b08ad6' },
  deniz: { haut: '#efc39b', haar: '#8b3a1e', frisur: 'locken', shirt: '#f28fad' },
  hasan: { haut: '#c98a55', haar: '#9ca3af', frisur: 'glatze', shirt: '#f5f5f4', bart: true },
}

export function Figur({ id, groesse = 48, hintergrund }: { id: string; groesse?: number; hintergrund?: string }) {
  if (id === 'pamuk' || id === 'duman') return <Katze groesse={groesse} farbe={id === 'pamuk' ? '#ffffff' : '#9aa3ad'} hintergrund={hintergrund} />
  if (id === 'erzaehler') return <ErzaehlerSymbol groesse={groesse} />
  const s = STILE[id] ?? STILE.lukas
  return (
    <svg viewBox="0 0 100 100" width={groesse} height={groesse} aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill={hintergrund ?? '#f5efe3'} />
      <clipPath id={`kreis-${id}`}>
        <circle cx="50" cy="50" r="50" />
      </clipPath>
      <g clipPath={`url(#kreis-${id})`}>
        {s.frisur === 'lang' && <path d="M27 42 Q27 18 50 18 Q73 18 73 42 L76 82 L24 82 Z" fill={s.haar} />}
        {s.frisur === 'tuch' && <path d="M25 46 Q25 16 50 16 Q75 16 75 46 L80 88 L20 88 Z" fill={s.tuch} />}
        <path d="M16 104 Q16 74 50 72 Q84 74 84 104 Z" fill={s.shirt} />
        <rect x="44" y="60" width="12" height="14" rx="4" fill={s.haut} />
        <circle cx="50" cy="45" r="20" fill={s.haut} />
        {s.frisur === 'kurz' && <path d="M30 44 Q28 22 50 21 Q72 22 70 44 Q66 32 56 31 Q46 34 36 32 Q32 36 30 44 Z" fill={s.haar} />}
        {s.frisur === 'lang' && <path d="M30 44 Q30 22 50 22 Q70 22 70 44 Q60 30 44 32 Q36 36 30 44 Z" fill={s.haar} />}
        {s.frisur === 'dutt' && (
          <>
            <circle cx="50" cy="20" r="9" fill={s.haar} />
            <path d="M30 44 Q29 23 50 23 Q71 23 70 44 Q64 31 50 31 Q36 31 30 44 Z" fill={s.haar} />
          </>
        )}
        {s.frisur === 'wuschel' && (
          <path d="M29 44 L30 30 L36 33 L38 22 L45 29 L50 19 L55 28 L62 21 L64 31 L70 29 L71 44 Q64 33 50 33 Q36 33 29 44 Z" fill={s.haar} />
        )}
        {s.frisur === 'locken' && (
          <g fill={s.haar}>
            {[[32, 34], [38, 26], [47, 22], [56, 23], [64, 28], [69, 36], [30, 44], [70, 46], [28, 54], [72, 56]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="8" />
            ))}
          </g>
        )}
        {s.frisur === 'tuch' && <path d="M29 46 Q29 24 50 24 Q71 24 71 46 Q68 30 50 30 Q32 30 29 46 Z" fill={s.tuch} opacity="0.85" />}
        {s.frisur === 'glatze' && (
          <>
            <path d="M30 46 Q29 36 33 34 L34 46 Z" fill={s.haar} />
            <path d="M70 46 Q71 36 67 34 L66 46 Z" fill={s.haar} />
          </>
        )}
        <circle cx="43" cy="46" r="2.3" fill="#1d3557" />
        <circle cx="57" cy="46" r="2.3" fill="#1d3557" />
        <circle cx="38" cy="53" r="3.5" fill="#f28f8f" opacity="0.35" />
        <circle cx="62" cy="53" r="3.5" fill="#f28f8f" opacity="0.35" />
        {s.brille && (
          <g fill="none" stroke="#1d3557" strokeWidth="1.6">
            <circle cx="43" cy="46" r="5.5" />
            <circle cx="57" cy="46" r="5.5" />
            <path d="M48.5 46 L51.5 46" />
          </g>
        )}
        {s.bart && <path d="M42 54 Q50 51 58 54 Q55 57 50 55 Q45 57 42 54 Z" fill={s.haar} />}
        <path d="M44 56 Q50 61 56 56" fill="none" stroke="#1d3557" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  )
}

export function Katze({ groesse = 48, farbe = '#ffffff', hintergrund }: { groesse?: number; farbe?: string; hintergrund?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={groesse} height={groesse} aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill={hintergrund ?? '#dfeff0'} />
      <path d="M26 40 L30 16 L46 32 Z" fill={farbe} stroke="#cbd5e1" strokeWidth="1" />
      <path d="M74 40 L70 16 L54 32 Z" fill={farbe} stroke="#cbd5e1" strokeWidth="1" />
      <path d="M31 34 L32 22 L41 31 Z" fill="#f4a3a8" />
      <path d="M69 34 L68 22 L59 31 Z" fill="#f4a3a8" />
      <ellipse cx="50" cy="52" rx="28" ry="25" fill={farbe} stroke="#cbd5e1" strokeWidth="1" />
      <ellipse cx="40" cy="49" rx="3.5" ry="5" fill="#2a9d8f" />
      <ellipse cx="60" cy="49" rx="3.5" ry="5" fill="#2a9d8f" />
      <circle cx="40" cy="48" r="1.4" fill="#1d3557" />
      <circle cx="60" cy="48" r="1.4" fill="#1d3557" />
      <path d="M47 58 L53 58 L50 61 Z" fill="#f4a3a8" />
      <path d="M50 61 Q47 65 44 63 M50 61 Q53 65 56 63" fill="none" stroke="#64748b" strokeWidth="1.3" />
      <g stroke="#94a3b8" strokeWidth="1">
        <path d="M30 58 L14 55 M30 61 L14 63 M70 58 L86 55 M70 61 L86 63" />
      </g>
    </svg>
  )
}

function ErzaehlerSymbol({ groesse }: { groesse: number }) {
  return (
    <svg viewBox="0 0 100 100" width={groesse} height={groesse} aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill="#f5efe3" />
      <path d="M22 34 Q36 28 50 36 L50 72 Q36 64 22 70 Z" fill="#0f8b8d" />
      <path d="M78 34 Q64 28 50 36 L50 72 Q64 64 78 70 Z" fill="#14a3a5" />
      <path d="M28 42 Q36 39 44 43 M28 50 Q36 47 44 51 M56 43 Q64 39 72 42 M56 51 Q64 47 72 50" stroke="#fbf6ec" strokeWidth="2" fill="none" />
    </svg>
  )
}
