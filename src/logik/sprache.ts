// Sprachausgabe über die eingebaute Stimme des Geräts (Web Speech API, Türkisch tr-TR).

let stimme: SpeechSynthesisVoice | null = null
let lauf = 0 // erhöht sich bei jedem Stopp, damit alte Abläufe abbrechen

export const sprachausgabeMoeglich = typeof window !== 'undefined' && 'speechSynthesis' in window

function sucheStimme() {
  if (!sprachausgabeMoeglich) return null
  const alle = window.speechSynthesis.getVoices()
  const tr = alle.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('tr'))
  stimme = tr.find((v) => v.localService) ?? tr[0] ?? null
  return stimme
}

if (sprachausgabeMoeglich) {
  sucheStimme()
  window.speechSynthesis.addEventListener?.('voiceschanged', sucheStimme)
}

export function tuerkischeStimmeVorhanden(): boolean {
  return !!(stimme ?? sucheStimme())
}

export function stoppe() {
  lauf++
  if (sprachausgabeMoeglich) window.speechSynthesis.cancel()
}

function eineAeusserung(text: string, langsam: boolean): Promise<void> {
  return new Promise((fertig) => {
    if (!sprachausgabeMoeglich) return fertig()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'tr-TR'
    const v = stimme ?? sucheStimme()
    if (v) u.voice = v
    u.rate = langsam ? 0.6 : 0.9
    let erledigt = false
    const ende = () => {
      if (!erledigt) {
        erledigt = true
        fertig()
      }
    }
    u.onend = ende
    u.onerror = ende
    // Sicherheitsnetz, falls ein Browser „onend“ vergisst
    setTimeout(ende, 2500 + text.length * (langsam ? 160 : 100))
    window.speechSynthesis.speak(u)
  })
}

/** Liest einen Text vor. */
export async function sprich(text: string, langsam = false) {
  stoppe()
  const meinLauf = lauf
  await new Promise((r) => setTimeout(r, 60)) // manche Browser brauchen nach cancel() eine Pause
  if (meinLauf !== lauf) return
  await eineAeusserung(text, langsam)
}

/** Liest mehrere Sätze nacheinander vor und meldet den aktuellen Satz. */
export async function sprichFolge(
  saetze: string[],
  { langsam = false, ab = 0, beiSatz }: { langsam?: boolean; ab?: number; beiSatz?: (i: number) => void },
): Promise<boolean> {
  stoppe()
  const meinLauf = lauf
  await new Promise((r) => setTimeout(r, 60))
  for (let i = ab; i < saetze.length; i++) {
    if (meinLauf !== lauf) return false
    beiSatz?.(i)
    await eineAeusserung(saetze[i], langsam)
    if (meinLauf !== lauf) return false
    await new Promise((r) => setTimeout(r, langsam ? 450 : 250))
  }
  return meinLauf === lauf
}
