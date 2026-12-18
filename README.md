# Dyb Læring fra bunden — din vej til at mestre deep learning

Et komplet, interaktivt kursus på dansk: fra **«hvad er AI?»** til at bygge dit eget neurale netværk, din egen autograd-motor, attention og en lille GPT — alt sammen i browseren.
Lavet som en Duolingo-agtig læringssti med små lektioner, spil, visualiseringer, quizzer og rigtige projekter.

**Prøv det:** <https://h1ghlydev.github.io/deep-learning-from-scratch/>

## Vejen fra nybegynder til master

| Trin | Enhed | Hvad du kan bagefter |
|---|---|---|
| 🐣 **0** | **Start her! Mød Bobo** — *ingen kode* | Forklare, hvordan en AI lærer: eksempler, gæt, fejl, «ned ad bakken», hjerneceller og ord-gæt. Lavet så selv en 5-årig kan være med. |
| 🧮 **1** | NumPy | Tænke i arrays, former og broadcasting. *Projekt: Billedlaboratoriet* |
| 📉 **2** | Hvordan maskiner lærer | Neuron, tab, afledte, gradient descent, lineær og logistisk regression. *Projekt: Forudsig huspriser* |
| 🕸️ **3** | Neurale netværk fra bunden | Forward pass, softmax, backpropagation i hånden, mini-batches, regularisering, Adam, foldninger. *Projekt: Spiral-udfordringen* |
| ⚙️ **4** | Din egen autograd-motor | Bygge det, PyTorchs `.backward()` gør. *Projekt: Din motor lærer måner* |
| 💬 **5** | Sprogmodeller & transformere | Bigram, sampling, attention, en transformer-blok. *Projekt: Den danske navnegenerator* |
| 🔥 **6** | PyTorch | Tensorer, træningsløkker, MNIST med CNN, en lille GPT (køres på din pc eller i Colab) |
| 🏆 **7** | Vis hvad du kan | Ét ærligt eksperiment og en skriftlig rapport |

Enhed 0 er skrevet til nybegyndere. Fra enhed 1 begynder koden, og sværhedsgraden stiger trin for trin. Efter enhed 7 kan du bygge, træne og evaluere modeller fra bunden og forklare, hvorfor de virker. Det er fundamentet, ikke slutningen: videre derfra er især læsning af forskningsartikler, større datasæt og eksperimenter på egen hånd.

## Det du får

| | |
|---|---|
| 🗺️ **Læringssti** | 8 enheder, 38 lektioner, 6 projekter, XP, streak og præstationer (gemt i din browser). |
| 🎮 **Spil og visualiseringer** | 28 interaktive ting: tegn et billede af tal, varmt/koldt, rul bolden ned ad bakken, «skal vi på tur?», en legeplads hvor du selv træner et netværk, beregningsgrafer, foldninger, attention m.fl. |
| ❓ **Quizzer undervejs** | Flervalg og «sæt i rækkefølge». Svar du forkert, kommer spørgsmålet igen til sidst. |
| 💻 **Kodeopgaver** | 97 opgaver i Python/NumPy. De kører i browseren (via [Pyodide](https://pyodide.org)) og bedømmes automatisk. |
| ⭐ **Tests** | Efter hver enhed samles quizspørgsmålene i en test. |
| 🛠️ **Rigtige projekter** | Seks projekter (ét uden kode og fem med kode) med bedømte delmål og billeder af dit resultat. |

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
js/viz.js         de interaktive visualiseringer og børnespil (<viz navn/> i lektionerne)
js/units.js       enhederne (titel, farve, emoji)
js/00_start.js    enhed 0: Start her (ingen kode)
js/01…06_*.js     lektionerne (tekst, kort, opgaver, tests, quiz)
js/07_projects.js de fem kodeprojekter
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

Et spørgsmål midt i lektionen er `{ q, options, answer, why }`, og en «sæt i rækkefølge»-opgave er `{ type: "order", q, items, why }`.
I kodeopgaver kan Python bruge `plot(liste, 'titel')`, `show_image(2d_array, 'titel')` og `show_boundary(X, y, forudsig_funktion, 'titel')`.
