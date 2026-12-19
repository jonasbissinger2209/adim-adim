// Das feste Format aller Lerninhalte (JSON-Dateien im Ordner /content).
// Diese Typen sind gleichzeitig die Beschreibung des Schemas.

export type FigurId = string

export interface Figur {
  id: FigurId
  name: string
  rolle: string // z. B. "Tochter der Familie Yılmaz"
  farbe: string // Farbe der Sprechblase
}

export interface Eigenname {
  name: string // so, wie er geschrieben wird, z. B. "İstanbul"
  de: string // kurze Erklärung
}

export interface BuchInfo {
  nummer: number
  titel: string
  untertitel: string
  niveau: string // z. B. "A0 → A1"
  wortziel: number // angepeilter Gesamtwortschatz am Ende des Buchs
  kapitelGeplant: number
  beschreibung: string
}

export interface NeuesWort {
  lemma: string // Grundform, z. B. "ev" oder "hoş geldin"
  de: string // Bedeutung
  wortart: string // "Nomen", "Verb", "Adjektiv", "Ausdruck" …
  bild?: string // Name einer Illustration
  einstieg?: boolean // im Einstieg mit Bild zeigen (3–5 pro Kapitel)
  eselsbruecke?: string
  hinweis?: string
}

export interface Wortteil {
  t: string // Text des Bausteins, z. B. "ler"
  de: string // Bedeutung, z. B. "Mehrzahl"
  grammatik?: string // ID aus grammatik.json
}

export interface Form {
  lemma: string // Grundform (muss eingeführt sein)
  de: string // Bedeutung dieser Form
  teile?: Wortteil[]
  vorschau?: boolean // Form wird als fester Ausdruck gezeigt, die Grammatik kommt später
  hinweis?: string
}

export interface Satz {
  sprecher: FigurId | 'erzaehler'
  tr: string
  de: string
}

export interface GrammatikBeispiel {
  tr: string
  de: string
}

export type GrammatikAnimation =
  | { typ: 'andocken'; beispiele: { stamm: string; suffixe: string[]; de: string }[]; hinweis?: string }
  | { typ: 'buchstaben'; buchstaben: { zeichen: string; wie: string; beispiel: string; de: string }[] }
  | { typ: 'satzbau'; paare: { de: string[]; tr: string[]; weg?: number[]; hinweis?: string }[] }
  // Vierfach-Vokalharmonie (mi/mı/mu/mü): 2×2-Tabelle, das Teilchen fliegt neben das Wort
  | { typ: 'vierfach'; beispiele: { wort: string; teilchen: string; de: string }[] }

export interface Grammatik {
  id: string
  titel: string
  erklaerung: string[] // Absätze; **fett** ist erlaubt
  beispiele: GrammatikBeispiel[]
  animation?: GrammatikAnimation
  eselsbruecke?: string
  typischeFehler?: string[]
}

interface UebungBasis {
  tipp: string
  erklaerung?: string // wird nach dem Prüfen gezeigt
}

export interface UebungAuswahl extends UebungBasis {
  typ: 'auswahl'
  frage: string
  satz?: string // optional: türkischer Satz zur Frage
  optionen: string[]
  richtig: number
}

export interface UebungLuecke extends UebungBasis {
  typ: 'luecke'
  satz: string // mit ___ als Lücke
  de: string
  loesungen: string[]
  wortbank: string[]
}

export interface UebungReihenfolge extends UebungBasis {
  typ: 'reihenfolge'
  de: string
  loesung: string // richtiger Satz
}

export interface UebungHoeren extends UebungBasis {
  typ: 'hoeren'
  audio: string // türkischer Text, der vorgelesen wird
  frage: string
  optionen: string[]
  richtig: number
}

export interface UebungSuffix extends UebungBasis {
  typ: 'suffix'
  stamm: string
  aufgabe: string // z. B. "Mehrzahl: viele Bücher"
  bausteine: string[]
  loesung: string
}

export type Uebung = UebungAuswahl | UebungLuecke | UebungReihenfolge | UebungHoeren | UebungSuffix

export interface DialogAntwort {
  tr: string
  de: string
  weiter: string // ID des nächsten Knotens
  bewertung: 'gut' | 'geht' | 'falsch'
  rueckmeldung?: string
}

export interface DialogKnoten {
  sagt: string
  de: string
  antworten?: DialogAntwort[]
  eingabe?: { akzeptiert: string[]; weiter: string; hilfe: string }
  ende?: boolean
}

export interface Dialog {
  figur: FigurId
  situation: string
  start: string
  knoten: Record<string, DialogKnoten>
}

export interface ZuPruefen {
  stelle: string
  grund: string
}

export interface Kapitel {
  id: string // z. B. "b1-k01"
  buch: number
  nummer: number
  titel: string
  untertitel: string
  einleitung: string // 1–3 Sätze auf Deutsch, worum es geht
  einstiegsphase?: boolean // erste Kapitel: Abdeckungsregel nur als Warnung
  szene: { bild: string }
  neueWoerter: NeuesWort[]
  text: Satz[]
  formen: Record<string, Form>
  grammatik: Grammatik
  uebungen: Uebung[]
  dialog: Dialog
  zuPruefen?: ZuPruefen[]
}

export interface Abschlusstest {
  buch: number
  titel: string
  vorlaeufig?: boolean
  hinweis?: string
  bestehenAb: number // 0.7
  bereiche: {
    id: 'lesen' | 'hoeren' | 'wortschatz' | 'grammatik' | 'dialog'
    titel: string
    lesetext?: Satz[]
    uebungen: Uebung[]
  }[]
}

export interface GrammatikEintrag {
  id: string
  titel: string
  buch: number
  kapitel: number
}
