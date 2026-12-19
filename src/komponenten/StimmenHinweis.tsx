import { useEffect, useState } from 'react'
import { sprachausgabeMoeglich, tuerkischeStimmeVorhanden } from '../logik/sprache'
import { Hinweisbox } from './Basis'

/** Hinweis, falls auf dem Gerät keine türkische Stimme installiert ist. */
export function StimmenHinweis() {
  const [fehlt, setFehlt] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setFehlt(!tuerkischeStimmeVorhanden()), 1200)
    return () => clearTimeout(t)
  }, [])
  if (!fehlt) return null
  return (
    <div className="mb-4">
      <Hinweisbox art="fehler" titel="Keine türkische Stimme gefunden">
        {sprachausgabeMoeglich ? (
          <>
            Dein Gerät hat (noch) keine türkische Vorlese-Stimme. So installierst du sie:
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <strong>iPhone/iPad:</strong> Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Türkisch
              </li>
              <li>
                <strong>Android:</strong> Einstellungen → System → Sprachen → Sprachausgabe (Text-in-Sprache) → Google-Sprachausgabe → Sprachdaten installieren → Türkisch
              </li>
              <li>
                <strong>Computer:</strong> In Chrome oder Edge sind türkische Stimmen meist schon dabei.
              </li>
            </ul>
          </>
        ) : (
          'Dieser Browser kann keine Texte vorlesen. Probiere Chrome, Edge oder Safari.'
        )}
      </Hinweisbox>
    </div>
  )
}
