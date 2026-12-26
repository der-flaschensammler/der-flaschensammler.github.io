# Der Flaschensammler

Kleine sozialkritische Browserspiele über Pfand, Miete und Würde. Die Kritik steckt in Regeln, Ereignissen und Zahlen. Der Humor geht nie auf Kosten des Sammlers, sondern auf Kosten des Systems.

## Die Spiele

### Spiel 1: Geht sich aus

![Spielfeld mit Bahnhof, Park, Wohnstraße und Supermarkt](spiel1/screenshot.png)

Fünf Tage lang Flaschen sammeln, am Freitag sind 40 € Miete fällig. Jeden Abend entscheidest du, worauf du verzichtest. Passanten, Polizist, Sicherheitsdienst und eine Supermarkt-Mitarbeiterin machen es dir schwer, ein paar Leute helfen.

Dauer: etwa 7 Minuten

| | Computer |
|---|---|
| Gehen | WASD oder Pfeiltasten |
| Suchen, abgeben | Leertaste |

### Spiel 2: Unersetzlich

![Büro mit Antrag, Regeln und Entscheidungsvorschlag einer KI](spiel2/screenshot.png)

Die Vorgeschichte: ein guter Job bei einer Versicherung, ein kaputter Rücken und eine KI, die alles von dir lernt.

Dauer: etwa 4 Minuten

| | Computer | Handy |
|---|---|---|
| Ablehnen, genehmigen | ← und → (oder A und D) | Knöpfe |
| Aufstehen, hinsetzen | Leertaste | Knopf |

### Spiel 3: Nicht zuständig

![Amt mit den Schaltern Meldeamt, Bank und Sozialamt](spiel3/screenshot.png)

Der Amtsweg: Drei Schalter schicken dich im Kreis. Mit Hartnäckigkeit und der Hilfe eines Sozialarbeiters bekommst du trotzdem alle Zettel, bevor das Amt zusperrt.

Dauer: etwa 1 bis 2 Minuten

| | Computer |
|---|---|
| Gehen | WASD oder Pfeiltasten |
| Dranbleiben | beim Schalter stehen bleiben |

### Spiel 4: Nach dem Stadtfest

![Straße im Morgengrauen, der Sammler läuft vor der Kehrmaschine davon](spiel4/screenshot.png)

Der Festmorgen: Überall liegen Flaschen, und hinter dir kommt die Kehrmaschine. Ein Geschicklichkeitsspiel mit Bierfässern, Standdächern und einem Luftballon.

Dauer: etwa 1 bis 2 Minuten

| | Computer |
|---|---|
| Springen | Leertaste, kurz oder lang |
| Mit dem Ballon steigen | Leertaste halten |

### Spiel 5: Kunst oder weg?

![Vernissage mit einem Bild aus Kronkorken, Flaschen und einer Sardinendose](spiel5/screenshot.png)

Der Kunstmarkt: Aus gesammeltem Müll wird ein Bild für eine Galerie. Je besser es zum Auftrag passt, desto mehr wird bei der Versteigerung bezahlt. Den Rest erledigen Zufall, Gäste und Experten.

Dauer: etwa 2 bis 3 Minuten

| | Computer |
|---|---|
| Aufhängen, verschieben | mit der Maus ziehen |
| Drehen | Ding im Bild anklicken |

## Ton

Alle Spiele haben Geräusche. Mit dem Knopf unter dem Spielfeld oder der Taste M schaltet man sie aus und ein. Die Wahl gilt für alle Spiele und bleibt gespeichert.

## Am Handy

Alle Spiele laufen am Handy, am besten im Querformat. Dort sind Spielfeld, Schrift und Knöpfe größer. In Spiel 1 fährt der Ausschnitt mit der Figur mit. Wo der Browser es kann, gibt es einen Knopf für Vollbild. Am Handy geht man, indem man einen Finger auflegt und zieht.

Mit 💬 öffnet man, was die Leute gesagt haben, mit ℹ️ die Beschreibung. Das Spiel pausiert solange. Im Hochformat läuft der Chat auch unter dem Spielfeld mit.

## Starten

`index.html` im Browser öffnen. Es gibt keine Abhängigkeiten und keinen Build-Schritt.

Alternativ mit einem lokalen Server, danach http://localhost:8000 öffnen:

```bash
python3 -m http.server 8000
```

## Aufbau

```
index.html, style.css   Übersicht aller Spiele
spiel1/                 Geht sich aus (Canvas)
spiel2/                 Unersetzlich (HTML)
spiel3/                 Nicht zuständig (Canvas)
spiel4/                 Nach dem Stadtfest (Canvas)
spiel5/                 Kunst oder weg? (Canvas)
beschreibung.css        Beschreibung unter den Spielen
sound.js, sound.css     Geräusche und Ton-Schalter
handy.js, handy.css     Handy: Querformat, Chat und Beschreibung
```

Jedes Spiel ist eigenständig, nur `beschreibung.css`, `sound.*` und `handy.*` sind gemeinsam. Die Geräusche erzeugt `sound.js` direkt im Browser, es gibt keine Tondateien. In allen gilt:

- `config.js` enthält die Zahlen fürs Balancing, unten bei `PHONE` die Maße fürs Querformat am Handy.
- `texts.js` enthält die Texte.
- `game.js` steuert den Ablauf, in Spiel 1 und 2 übernimmt `ui.js` die Anzeige.
- `BESCHREIBUNG.txt` enthält den Text, der am Computer unter dem Spiel steht und am Handy hinter ℹ️.

Spiel 1 hat zusätzlich `map.js` (Positionen), `entities.js` (Verhalten der Figuren), `figures.js` und `scenery.js` (Grafik) sowie `chat.js` (Verlauf der Bemerkungen). Spiel 3, 4 und 5 haben eigene Fassungen von `figures.js`, `scenery.js` und `chat.js`, in Spiel 4 baut `course.js` die Strecke. In Spiel 5 zeichnet `items.js` die gesammelten Dinge, und `critique.js` schreibt die Expertenkritiken.

## Neues Spiel hinzufügen

1. Ordner `spielN/` mit `index.html` und `screenshot.png` anlegen.
2. In der `index.html` der Übersicht einen `<article>`-Block kopieren und anpassen.
