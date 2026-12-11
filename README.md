# MITTELALTER – Deine Lernchallenge

Deutschsprachige Lernwebsite für Geschichte in Jahrgang 7. 72 Lernkarten, 90 Quizaufgaben und ein interaktiver Atlas zu neun Themen. Die Website nutzt HTML, CSS und JavaScript. Alle Programmdateien und SVGs liegen vor Ort. Der Browser speichert Fortschritt, Fehler und Bestleistungen in seinem LocalStorage.

## Starten

Öffne `index.html`. Auf Smartphones ist das Querformat für Karten und Quiz am bequemsten. Die Website funktioniert auch im Hochformat. Fortschrittsdaten gehören zum jeweiligen Browser und zur jeweiligen Website-Adresse.

## Auf GitHub Pages veröffentlichen

1. Erstelle auf GitHub ein **öffentliches** Repository namens `mittelalter-lernchallenge`.
2. Lade den **Inhalt** dieses Projektordners in das Repository hoch. `index.html`, `assets`, `css`, `data` und `js` müssen direkt im Stammverzeichnis des Branches `main` liegen. Du kannst den entpackten Inhalt über **Add file → Upload files** ablegen oder mit Git pushen.
3. Öffne **Settings → Pages**. Wähle unter **Build and deployment** die Quelle **Deploy from a branch**, dann **main** und **/(root)**. Speichere.
4. Warte, bis der Pages-Lauf im Bereich **Actions** erfolgreich ist. Öffne den unter **Settings → Pages** angezeigten Link. Für das Konto torom49 lautet die erwartete Adresse `https://torom49.github.io/mittelalter-lernchallenge/`.

[Anleitung von GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Dateien und Lernstoff

- `data/cards.js` enthält je Thema acht Karten. Die Gruppen folgen der Reihenfolge des Atlas.
- `data/questions.js` enthält je Thema zehn Quizaufgaben. Jede Zeile enthält Typ, Stufe, Aufgabe, Lösung mit Optionen, Erklärung und optionales Material. Mehrfachauswahl trennt richtige und falsche Optionen mit einer Tilde.
- `js/atlas.js` enthält die selbst gezeichneten SVG-Modelle und Atlasdaten. `js/atlas-ui.js` steuert die Übungen.
- Quellen und Bildnachweise sind über **Start → Auswertung** erreichbar.

Die Lerninhalte orientieren sich an der Auftragsbeschreibung. Die im Auftrag genannten Unterrichtsmaterialien liegen der App nur über diese Beschreibung vor. Der Atlas enthält ein eigenes Ständemodell und das gemeinfreie Digitalisat des Holzschnitts der Ausgabe 1492. Das Bild liegt lokal vor und ist auch in einer Quizaufgabe vergrößerbar. Für die Regel Benedikts gilt die übliche Kapitelzählung: Die Kapitel 11–13 regeln Gottesdienste des Stundengebets. Vorbild und Verantwortung des Abtes behandelt besonders Kapitel 2, Demut ausführlich Kapitel 7. Canossa 1077 ist in den Erklärungen als ergänzendes Zeitwissen gekennzeichnet.
