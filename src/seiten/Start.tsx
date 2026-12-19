import { motion } from 'framer-motion'
import { Balken, Karte, Knopf } from '../komponenten/Basis'
import { Figur } from '../komponenten/Figur'
import { buchFortschritt, buchFreigeschaltet, naechstesKapitel } from '../logik/fortschritt'
import { buecher, kapitelVonBuch } from '../logik/inhalte'
import { geheZu } from '../logik/router'
import { lernserie, useSpielstand } from '../logik/speicher'
import { istFaellig } from '../logik/srs'

const BUCH_FARBEN = ['from-tuerkis to-[#14a3a5]', 'from-terra to-[#e99a83]', 'from-[#3b6fb6] to-[#5b8fd6]', 'from-[#7c5aa6] to-[#9d7cc7]']

export function Start() {
  const s = useSpielstand()
  const serie = lernserie(s)
  const faellig = Object.values(s.karten).filter(istFaellig).length
  const weiter = naechstesKapitel(s)

  return (
    <div className="space-y-5 px-4 pt-6 pb-28">
      <div className="flex items-center gap-3">
        <Figur id="elif" groesse={56} hintergrund="#fde2d8" />
        <div className="flex-1">
          <div className="text-2xl font-bold">Merhaba! 👋</div>
          <div className="text-nacht/60">Schön, dass du da bist.</div>
        </div>
        <div className="flex flex-col items-center rounded-2xl bg-white px-3 py-2 shadow-sm" title="Lernserie">
          <span className="text-2xl">{serie > 0 ? '🔥' : '🌱'}</span>
          <span className="text-sm font-bold">
            {serie} {serie === 1 ? 'Tag' : 'Tage'}
          </span>
        </div>
      </div>

      {weiter && (
        <Karte className="bg-gradient-to-br from-tuerkis to-[#14a3a5] text-white ring-0">
          <div className="text-sm font-semibold opacity-90">
            {s.kapitel[weiter.id]?.schritte.length ? 'Weiterlesen' : 'Als Nächstes'} · Buch {weiter.buch}, Kapitel {weiter.nummer}
          </div>
          <div className="mt-1 text-2xl font-bold">{weiter.titel}</div>
          <div className="opacity-90">{weiter.untertitel}</div>
          <button
            type="button"
            onClick={() => geheZu(`/buch/${weiter.buch}/kapitel/${weiter.nummer}`)}
            className="mt-4 w-full rounded-2xl bg-white py-3 font-bold text-tuerkis-dunkel shadow-[0_4px_0_rgba(0,0,0,0.15)] active:translate-y-1 active:shadow-none"
          >
            Los geht's →
          </button>
        </Karte>
      )}
      {!weiter && (
        <Karte>
          <div className="text-lg font-bold">Alle vorhandenen Kapitel geschafft! 🎉</div>
          <p className="text-nacht/70">Neue Kapitel kommen bald. Bis dahin: Vokabeln wiederholen oder den Abschlusstest machen.</p>
        </Karte>
      )}

      <Karte onClick={() => geheZu('/vokabeln')} className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sand/40 text-3xl">🃏</div>
        <div className="flex-1">
          <div className="font-bold">Vokabeltrainer</div>
          <div className="text-nacht/60">{faellig > 0 ? `${faellig} ${faellig === 1 ? 'Wort ist' : 'Wörter sind'} heute dran` : Object.keys(s.karten).length ? 'Heute alles wiederholt ✓' : 'Lies ein Kapitel, dann geht es los'}</div>
        </div>
        {faellig > 0 && <span className="rounded-full bg-terra px-3 py-1 text-sm font-bold text-white">{faellig}</span>}
      </Karte>

      <div>
        <h2 className="mb-3 text-xl font-bold">Deine Bücher</h2>
        <div className="space-y-3">
          {buecher.map((b, i) => {
            const frei = buchFreigeschaltet(s, b.nummer)
            const f = buchFortschritt(s, b.nummer)
            const vorhanden = kapitelVonBuch(b.nummer).length
            return (
              <motion.button
                key={b.nummer}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => geheZu(`/buch/${b.nummer}`)}
                className={`relative w-full overflow-hidden rounded-3xl bg-gradient-to-br p-4 text-left text-white shadow-sm ${BUCH_FARBEN[i % 4]} ${frei ? '' : 'opacity-60 grayscale-[40%]'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold opacity-90">
                      Buch {b.nummer} · {b.niveau}
                    </div>
                    <div className="text-xl font-bold">{b.titel}</div>
                    <div className="opacity-90">{b.untertitel}</div>
                  </div>
                  <span className="text-2xl">{frei ? '📖' : '🔒'}</span>
                </div>
                {frei && vorhanden > 0 ? (
                  <div className="mt-3">
                    <Balken anteil={f.fertig / f.geplant} farbe="bg-white" />
                    <div className="mt-1 text-sm opacity-90">
                      {f.fertig} von {f.geplant} Kapiteln
                      {vorhanden < f.geplant && ` (${vorhanden} schon verfügbar)`}
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 text-sm opacity-90">{frei ? 'Kapitel folgen bald' : `Freischalten: Abschlusstest von Buch ${b.nummer - 1} mit 70 %`}</div>
                )}
              </motion.button>
            )
          })}
        </div>
      </div>
      <div className="pt-2 text-center">
        <Knopf art="leise" onClick={() => geheZu('/fortschritt')}>
          Fortschritt, Einstellungen & Sicherung
        </Knopf>
      </div>
    </div>
  )
}
