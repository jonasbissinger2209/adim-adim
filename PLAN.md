# Adım Adım – Türkisch lernen mit Graded Readers (A0 → B1)

## Die Geschichte

**Lukas Becker** (21, aus Köln) verbringt ein Auslandsjahr in İstanbul und wohnt bei **Familie Yılmaz** in Kadıköy:
Mehmet (Vater, Lehrer), Ayşe (Mutter, Ärztin), Elif (20, Architekturstudentin), Can (10), Fatma Babaanne (78), Kater Pamuk.
Dazu kommen Hasan Amca (Laden an der Ecke) und Duman (der graue Kater der Nachbarn).

**Roter Faden 1 – das Familiengeheimnis:** Babaannes Bruder **Ahmet** ging 1964 als Gastarbeiter nach Köln. Seit Jahrzehnten
gibt es keinen Kontakt mehr. Lukas will helfen, ihn zu finden.

**Roter Faden 2 – die Liebesgeschichte:** **Deniz** (22) ist Elifs beste Freundin, studiert Musik und jobbt in einem kleinen
Buchcafé in Moda. (Wortspiel: *deniz* heißt „Meer“ – das Wort lernt Lukas schon in Kapitel 3 am Fenster.)

| Buch | Liebesgeschichte |
|---|---|
| 1 | Erste Begegnung im Buchcafé (Kap. 13/14): Lukas bestellt stotternd einen Tee und verwechselt Wörter, Deniz lacht – nett. Auf der Fähre (Kap. 19) treffen sie sich zufällig wieder. |
| 2 | Lukas fragt sie (mit Elifs heimlicher Hilfe) nach einem Treffen: erstes Date am Bosporus (Kap. 10/11 – Futur: „Cumartesi ne yapacaksın?“). Missverständnis mit einem Kommilitonen, Eifersucht, Versöhnung. Am Ende von Buch 2 ein fast-Kuss auf der Fähre. |
| 3 | Deniz kommt mit auf die Reise ans Schwarze Meer. Sie kommen zusammen (Kap. 19: „Keşke …“ – Wünsche). |
| 4 | Fernbeziehung droht, weil Lukas' Jahr endet („Kalırsan …“ – Konditional). Lukas entscheidet sich – Schlussszene beim Wiedersehen von Babaanne und Ahmet. |

## Ordnerstruktur

```
adim-adim/
├── content/                ← ALLE Lerninhalte (JSON), ohne Code
│   ├── buecher.json        ← die 4 Bücher (Titel, Niveau, geplante Kapitel)
│   ├── figuren.json        ← Figuren
│   ├── eigennamen.json     ← Namen (werden nicht als Vokabeln gezählt)
│   ├── grammatik.json      ← Grammatik-Budget: welcher Baustein ab welchem Kapitel
│   └── buch1/
│       ├── kapitel01.json …
│       └── abschlusstest.json
├── scripts/pruefe-inhalte.ts   ← Prüfskript (npm run pruefen)
├── public/icons/           ← App-Symbole
└── src/
    ├── typen/inhalt.ts     ← Format aller JSON-Dateien (= Schema)
    ├── logik/              ← Wörterbuch, Speichern, Vokabeltrainer, Sprachausgabe
    ├── komponenten/        ← Illustrationen (SVG), Wort-Fenster, Knöpfe
    ├── kapitel/            ← die 6 Schritte eines Kapitels + Animationen
    ├── uebungen/           ← alle Übungsarten
    └── seiten/             ← Start, Buch, Vokabeltrainer, Wörter, Fortschritt, Test
```

## Lehrplan

### Buch 1 – „İstanbul'a Hoş Geldin!“ (A0 → A1, ca. 300 Wörter, 20 Kapitel)

| Nr. | Titel | Grammatik | Status |
|---|---|---|---|
| 1 | Merhaba! | Aussprache, Sätze ohne „sein“ | ✅ fertig |
| 2 | Bu kim? | bu/o, kim?/ne?, bir | ✅ fertig |
| 3 | Yeni bir oda | Mehrzahl -ler/-lar, kleine Vokalharmonie | ✅ fertig |
| 4 | Çay mı, kahve mi? | Fragewort mi/mı/mu/mü, große Vokalharmonie | Tee mit der ganzen Familie (wiederholt anne, babaanne, kardeş, değil, siz, ben) |
| 5 | Ben Almanım | Endungen für „sein“ | |
| 6 | Pamuk nerede? | Ort -de/-da/-te/-ta | |
| 7 | Evde ne var? | var/yok, değil | |
| 8 | Bir, iki, üç | Zahlen, kaç? | |
| 9 | Benim ailem | Besitz-Endungen | |
| 10 | Ne yapıyorsun? | Präsens -iyor | |
| 11 | Kahve içmiyorum | -iyor verneint/Frage | |
| 12 | Okula gidiyorum | Richtung -e/-a | |
| 13 | Almanya'dan geliyorum | Herkunft -den/-dan | erste Begegnung mit Deniz |
| 14 | Kitap kafede | bestimmtes Objekt -i | Deniz im Buchcafé |
| 15 | Saat kaç? | Uhrzeit | |
| 16 | Elif'in kedisi | Genitiv + Besitz | |
| 17 | Ne yapmak istiyorsun? | -mek/-mak + istemek | |
| 18 | Buyurun! | Befehlsform, -elim | |
| 19 | Vapurla Eminönü'ne | ile / -le | Deniz auf der Fähre |
| 20 | Eski fotoğraf | Wiederholung | Babaanne zeigt das Foto von Ahmet |

### Buch 2 – „Eski Mektuplar“ (A1 → A2, 22 Kapitel)
Vergangenheit -di · „war“ (idi) · Raum-Postpositionen · Komparativ · -ebil · -meli/lazım · Futur -ecek · için/gibi/kadar ·
Ordnungszahlen/Datum · Wortbildung -ci/-li/-siz/-lik · Verbalnomen · -den önce/sonra · -ken · -miş · kendi · -ince

### Buch 3 – „Karadeniz'e Yolculuk“ (A2, 24 Kapitel)
Aorist · -iyordu · -mişti · Partizipien -en/-dik/-ecek · -ip/-erek · Passiv · Kausativ · indirekte Rede · -mek zorunda ·
Meinungen · -e rağmen/-den beri · hem…hem/ne…ne · keşke · -dikçe · -ki

### Buch 4 – „Kavuşma“ (A2 → B1, 30 Kapitel)
Konditional -se/-irse · Irrealis -seydi · -diği için/-diğinde/-ene kadar/-diği halde · indirekte Fragen · -miş gibi ·
Vermutung · -ecekti · Amts- und Zeitungssprache · Diskutieren, Konnektoren, Sprichwörter

## Ein neues Kapitel hinzufügen

1. Eine Kapiteldatei kopieren, z. B. `content/buch1/kapitel03.json` → `kapitel04.json`.
2. Inhalt anpassen: `id`, `nummer`, `titel`, `neueWoerter`, `text`, `formen`, `grammatik`, `uebungen`, `dialog`.
   - Jede gebeugte Wortform, die im Text neu vorkommt (z. B. `evlerde`), kommt mit ihren Bausteinen in `formen`.
   - Grammatik, die eigentlich erst später drankommt, mit `"vorschau": true` markieren.
   - Unsichere Stellen in `zuPruefen` eintragen.
3. `npm run pruefen` – das Skript meldet unbekannte Wörter, Grammatik vor der Zeit, fehlende Wiederholungen usw.
4. `npm run build` – fertig. Die App findet das neue Kapitel automatisch.

## Befehle

| Befehl | Wirkung |
|---|---|
| `npm install` | einmalig: alles Nötige installieren |
| `npm run dev` | App zum Ausprobieren starten (auch im WLAN auf dem Handy erreichbar) |
| `npm run pruefen` | Lerninhalte prüfen |
| `npm run build` | fertige App in den Ordner `dist/` bauen (für das Hochladen) |
