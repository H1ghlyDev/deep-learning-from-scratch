# Dyb Læring fra bunden — et interaktivt dansk kursus

Lær deep learning ved at **bygge det selv** — fra NumPy til din egen autograd-motor, attention og en lille GPT.
Kurset er bygget som en læringssti i stil med Duolingo: små lektioner, levende visualiseringer, quizzer og rigtige projekter.

**Prøv det:** <https://h1ghlydev.github.io/deep-learning-from-scratch/>

## Sådan er kurset bygget op

| | |
|---|---|
| 🗺️ **Læringssti** | 7 enheder med 30 lektioner. Din position, XP, streak og præstationer gemmes i browseren. |
| 🎨 **Visualiseringer** | 17 interaktive illustrationer: broadcasting, matrixprodukt, en neuron du kan skrue på, gradient descent, en legeplads hvor du selv træner et netværk, beregningsgrafer, foldninger, attention, en bigram-tæller m.fl. |
| ❓ **Quizzer undervejs** | Flervalgsspørgsmål og «sæt i rækkefølge»-opgaver midt i lektionerne. Svar du forkert, kommer spørgsmålet igen til sidst. |
| 💻 **Kodeopgaver** | 76 opgaver du løser i Python/NumPy. De kører i browseren (via [Pyodide](https://pyodide.org)) og bedømmes automatisk. |
| ⭐ **Enhedstests** | Efter hver enhed samles quizspørgsmålene i en test. |
| 🛠️ **Rigtige projekter** | Fem projekter, hvor du bygger noget fra bunden — se nedenfor. |

### Enhederne

1. **NumPy — dybe netværks sprog:** arrays, broadcasting, matrixprodukt → *Projekt: Billedlaboratoriet*
2. **Hvordan maskiner lærer:** neuron, tab, afledte, gradient descent, lineær og logistisk regression → *Projekt: Forudsig huspriser*
3. **Neurale netværk fra bunden:** forward pass, softmax, backpropagation, træning, mini-batches, regularisering, Adam, foldninger → *Projekt: Spiral-udfordringen*
4. **Din egen autograd-motor:** det, PyTorchs `.backward()` gør → *Projekt: Din motor lærer måner*
5. **Sprogmodeller & transformere:** optælling, sampling, attention, en transformer-blok → *Projekt: Den danske navnegenerator*
6. **PyTorch — den rigtige ting** (køres på din pc eller i Colab): tensorer, træningsløkker, MNIST-CNN, en lille GPT
7. **Vis hvad du kan:** ét ærligt eksperiment og en skriftlig rapport

## Kør lokalt

```
python -m http.server 8000      # åbn derefter http://localhost:8000
```

## Tjek at alle referenceløsninger består deres test

```
python verify.py                # kræver Python, NumPy og Node.js
python verify.py backprop       # kun lektioner hvis id indeholder «backprop»
```

Scriptet kører hver opgaves løsning gennem samme tjek som i browseren, og kontrollerer at startkoden *ikke* allerede består.

## Sådan er koden organiseret

Statisk side uden build-trin og uden afhængigheder (undtagen Pyodide, der hentes fra et CDN første gang).

```
index.html        skallen
style.css         designet
app.js            læringssti, lektionsafspiller, XP/streak, quizzer, kodeopgaver
worker.js         Python i browseren + `plot`, `show_image`, `show_boundary`
js/viz.js         de interaktive visualiseringer (<viz navn/> i lektionerne)
js/units.js       de 7 enheder (titel, farve, emoji)
js/01…06_*.js     lektionerne (tekst, kort, opgaver, tests, quiz)
js/07_projects.js de fem projekter
verify.py         tjekker alle opgaver
```

### Skriv en lektion

En lektion er et objekt med `cards` (tekst, spørgsmål og visualiseringer), `tasks` (kodeopgaver) og `quiz`.
I kortenes tekst kan du bruge små genveje:

| Genvej | Resultat |
|---|---|
| `<say>…</say>` | robotten fortæller (taleboble) |
| `<tip>…</tip>`, `<warn>…</warn>`, `<info>…</info>` | farvede bokse |
| `<flow>A{g} => B{bl} => C{o}</flow>` | pile-diagram (farver: `g`, `bl`, `p`, `o`, `r`; `<=` giver en rød bagudpil) |
| `<viz navn/>` | indsætter visualiseringen `navn` fra `js/viz.js` |

Et spørgsmål midt i lektionen er et objekt `{ q, options, answer, why }`, og en «sæt i rækkefølge»-opgave er `{ type: "order", q, items, why }`.

I kodeopgaver kan Python bruge `plot(liste, 'titel')`, `show_image(2d_array, 'titel')` og `show_boundary(X, y, forudsig_funktion, 'titel')`.
