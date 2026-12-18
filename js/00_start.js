// START HER! — enhed 0: ingen kode, kun spil og sjove ting. Lavet så en 5-årig kan være med.
(function () {
const add = l => (window.LESSONS = window.LESSONS || []).push(l);
const mc = (q, options, answer, why) => ({ q, options, answer, why });
const ord = (q, items, why) => ({ type: "order", q, items, why });

add({
  id: "start-bobo", unit: 0, title: "Mød Bobo, robotten 🤖", minutes: 4,
  cards: [
    `<say>Hej! Jeg hedder <b>Bobo</b> 🤖<br>Jeg er en robot. Og jeg vil <b>lære</b> ting! Vil du hjælpe mig? 🎈</say>
<h2>Hvad er AI? 🧠</h2>
<p style="font-size:1.15em">AI er en <b>computer, der kan lære</b>.<br>Ligesom dig! 🥰</p>`,
    `<say>Hvordan lærte <b>du</b>, hvad en hund er? 🐶<br>Du så <b>mange</b> hunde! Og nogen sagde: «Se, en hund!»</say>
<p style="font-size:1.15em;text-align:center"><span class="emo">🐕 🐩 🐶 🦮</span><br>= alle hunde!</p>`,
    mc("Hvordan lærer Bobo?", ["Ved at se mange eksempler 👀", "Ved at sove hele dagen 😴", "Ved at spise pizza 🍕", "Han er født klog 👶"], 0, "Ja! Bobo ser <b>mange</b> eksempler — præcis som dig. 🎉"),
    `<h2>Sådan lærer Bobo 🔁</h2>
<flow>👀 Se{bl} => 🤔 Gæt{p} => ✅ Rigtigt? Forkert?{g} => 📈 Bliv klogere{o}</flow>
<tip style="font-size:1.1em">Bobo gør det <b>igen og igen og igen</b>. Hver gang bliver han lidt klogere! 💪</tip>`,
    ord("Hjælp Bobo! Sæt i rækkefølge:", ["👀 Bobo ser et billede", "🤔 Bobo gætter: kat eller hund?", "✅ Vi siger: rigtigt eller forkert", "📈 Bobo bliver lidt klogere"], "Præcis! Og så starter det forfra. Det er hele hemmeligheden bag AI! 🎉"),
    `<say>Nu ved du, hvordan en robot lærer! 🥳<br>Næste gang skal vi se, hvordan Bobo <b>ser</b> verden.</say>`,
  ],
  tasks: [],
  quiz: [
    { q: "Hvad er AI?", options: ["En computer, der kan lære 🧠", "En slags is 🍦", "En ny trøje 👕", "Et dyr 🐘"], answer: 0, why: "AI er en computer, der lærer — ligesom du lærer!" },
    { q: "Hvad gør Bobo, når han gætter forkert?", options: ["Han prøver at blive klogere 💪", "Han bliver sur 😠", "Han løber væk 🏃", "Han går i seng 😴"], answer: 0, why: "Fejl er godt! Hver fejl hjælper Bobo med at lære." },
  ],
});

add({
  id: "start-billeder", unit: 0, title: "Billeder er tal 🎨", minutes: 5,
  cards: [
    `<say>Bobo har ikke øjne som dig 👀<br>Han ser <b>tal</b>! 🔢</say>
<p style="font-size:1.15em">Et billede er lavet af små <b>firkanter</b>. De hedder <b>pixels</b>.<br>Hver firkant får et <b>tal</b>: ⚪ hvid = <b>0</b>, ⚫ sort = <b>1</b>.</p>`,
    `<h2>Tegn selv! ✏️</h2>
<p>Klik på firkanterne. Se til højre: det er sådan, <b>Bobo</b> ser dit billede!</p>
<viz pixel/>`,
    mc("Hvad ser Bobo, når han kigger på et billede?", ["Tal 🔢", "Lyde 🔊", "Lugte 👃", "Smag 👅"], 0, "Ja! For en computer er et billede bare <b>mange tal</b>."),
    `<say>Alt for en computer er tal: <b>billeder 🖼️, musik 🎵 og ord 💬</b>. Derfor er tal så vigtige!</say>`,
    mc("Et billede er 6 firkanter bredt og 6 firkanter højt. Hvor mange firkanter er der i alt?", ["12", "36", "6", "66"], 1, "6 gange 6 = <b>36</b> firkanter. Prøv at tælle dem i tegningen! 😄"),
  ],
  tasks: [],
  quiz: [
    { q: "Et sort felt i tegningen er tallet…", options: ["1", "0", "7", "100"], answer: 0, why: "Sort = 1 og hvid = 0." },
    { q: "Hvad kaldes de små firkanter i et billede?", options: ["Pixels", "Pizzaer", "Pindsvin", "Planeter"], answer: 0, why: "Pixels! Billedet på din skærm er millioner af dem." },
  ],
});

add({
  id: "start-varmt", unit: 0, title: "Varmt og koldt 🔥🧊", minutes: 5,
  cards: [
    `<say>Kender du legen <b>varmt og koldt</b>? 🔥🧊<br>Bobo har gemt et tal. Kan du finde det?</say>`,
    `<h2>Gæt tallet! 🎯</h2>
<p>Flyt skyderen og tryk <b>Gæt!</b> Er du tæt på, bliver det <b>varmt</b> 🔥. Langt væk? <b>Koldt</b> 🧊.</p>
<viz varmt/>`,
    `<say>Hvor langt du er fra tallet, hedder en <b>fejl</b> 📏.<br>Bobo vil have fejlen til at blive <b>0</b>!</say>`,
    mc("Du gætter 10, og tallet er 12. Hvor stor er fejlen?", ["2", "10", "12", "0"], 0, "Fra 10 til 12 er der <b>2</b> skridt. Fejlen er 2!"),
    `<tip style="font-size:1.1em">Sådan lærer robotter: de gætter → ser på <b>fejlen</b> → gætter igen, lidt bedre! 🎈</tip>`,
  ],
  tasks: [],
  quiz: [
    { q: "Når du er KOLD, er din fejl…", options: ["Stor 📏", "Lille 🤏", "Nul 0️⃣", "Blå 💙"], answer: 0, why: "Koldt = langt væk = stor fejl." },
    { q: "Hvad vil Bobo have fejlen til at blive?", options: ["0 — ingenting!", "1000", "Så stor som muligt", "En kage 🍰"], answer: 0, why: "Fejl 0 betyder, at Bobo gætter helt rigtigt! 🎯" },
  ],
});

add({
  id: "start-bakke", unit: 0, title: "Ned ad bakken ⛰️", minutes: 5,
  cards: [
    `<say>Forestil dig en <b>bold</b> ⚽ øverst på en bakke.<br>Bunden af bakken er der, hvor fejlen er <b>mindst</b>! 🏁</say>`,
    `<h2>Rul bolden! ⚽</h2>
<p>Tryk på knapperne. Hvem kommer først i bund?</p>
<viz bakke/>`,
    `<say>🐜 <b>Lille skridt</b>: sikkert, men langsomt.<br>🐻 <b>Lagom skridt</b>: hurtigt og godt!<br>🦖 <b>Kæmpe skridt</b>: bolden flyver ud! 💥</say>`,
    mc("Hvad sker der, hvis Bobo tager KÆMPE skridt?", ["Bolden flyver ud af dalen 💥", "Bolden kommer hurtigere i bund", "Ingenting", "Bolden bliver blå 💙"], 0, "Ja! For store skridt flyver man <b>forbi</b> bunden. Lagom er bedst. 🐻"),
    ord("Sådan gør Bobo. Sæt i rækkefølge:", ["👣 Mærk, hvilken vej der er nedad", "⬇️ Tag et lille skridt nedad", "🔍 Er du i bunden?", "🔁 Hvis ikke: gør det igen"], "Perfekt! Det hedder <b>gradient descent</b> — et svært ord for en let idé. 😄"),
  ],
  tasks: [],
  quiz: [
    { q: "Hvad er bunden af bakken?", options: ["Mindst mulig fejl 🎯", "Mest mulig fejl", "Bobos hjem 🏠", "Et hul 🕳️"], answer: 0, why: "Bunden = den mindste fejl. Dér er Bobo klogest!" },
    { q: "Hvorfor tager Bobo ikke altid kæmpe skridt?", options: ["Man flyver forbi bunden", "De er for små", "Man bliver træt", "De er forbudt"], answer: 0, why: "Kæmpe skridt kan sende bolden helt ud af dalen." },
  ],
});

add({
  id: "start-hjernecelle", unit: 0, title: "Bobos hjerneceller 🧠", minutes: 5,
  cards: [
    `<say>Bobos hjerne er lavet af små <b>hjerneceller</b> 🧠<br>De hedder <b>neuroner</b>. En hjernecelle <b>stemmer</b>!</say>`,
    `<h2>Skal vi på tur? 🗳️</h2>
<p>Hver ting stemmer <b>JA</b> eller <b>NEJ</b>. Nogle stemmer tæller <b>mere</b>. Prøv at ændre dem!</p>
<viz tur/>`,
    `<say>☀️ Solskin stemmer JA. 🌧️ Regn stemmer NEJ.<br>Hvor meget en stemme tæller, hedder en <b>vægt</b> ⚖️.</say>`,
    mc("Hvad er en «vægt» for en hjernecelle?", ["Hvor meget en stemme tæller ⚖️", "Hvor tung Bobo er", "En farve 🎨", "En bold ⚽"], 0, "Ja! Store vægte = vigtige ting. Små vægte = ikke så vigtige."),
    `<tip style="font-size:1.1em">En hjernecelle <b>lægger alle stemmer sammen</b>. Er summen over 0, siger den <b>JA</b>! 🎉<br>Og når Bobo lærer, ændrer han selv vægtene!</tip>`,
  ],
  tasks: [],
  quiz: [
    { q: "Hvad gør en hjernecelle (neuron)?", options: ["Lægger stemmer sammen og siger ja eller nej 🗳️", "Spiser is 🍦", "Flyver 🚀", "Maler billeder 🎨"], answer: 0, why: "En neuron lægger sine stemmer sammen." },
    { q: "Det regner, og regn tæller meget som NEJ. Hvad stemmer hjernecellen?", options: ["Vi bliver hjemme 🏠", "Vi tager på tur 🎉", "Vi flyver til månen 🌙", "Ingen af dem"], answer: 0, why: "Stor NEJ-stemme vinder." },
  ],
});

add({
  id: "start-farver", unit: 0, title: "Bobo lærer farver 🟠🔵", minutes: 5,
  cards: [
    `<say>Nu skal Bobo <b>skille</b> orange prikker fra blå prikker!<br>Han starter med at gætte helt vildt 🙈</say>`,
    `<h2>Træn Bobo! 🏋️</h2>
<p>Tryk <b>Lær!</b> Se, hvordan baggrunden skifter farve, mens Bobo bliver klogere. 🎨</p>
<viz kid-linje/>`,
    `<say>Bobo tegner en <b>streg</b> mellem de to farver. Jo længere han træner, jo bedre bliver stregen! 📏</say>`,
    mc("Hvad prøver Bobos streg at gøre?", ["Skille de orange fra de blå 🟠🔵", "Tegne en kat 🐱", "Spise prikkerne 😋", "Ingenting"], 0, "Præcis! Stregen deler prikkerne i to hold."),
    mc("Hvad tror du: Kan <b>én streg</b> skille en cirkel inde i en anden cirkel? 🎯", ["Nej — det er for svært for én streg", "Ja, altid", "Kun om tirsdagen", "Ved ikke"], 0, "Nej! Man har brug for en <b>krum</b> streg. Det lærer vi i næste lektion. 🧠"),
  ],
  tasks: [],
  quiz: [
    { q: "Hvad sker der, når Bobo træner?", options: ["Han gætter bedre og bedre 📈", "Han glemmer alt", "Han falder i søvn 😴", "Intet"], answer: 0, why: "Træning gør Bobo klogere." },
    { q: "Hvilke to farver skal Bobo skille?", options: ["Orange og blå", "Grøn og lilla", "Rød og gul", "Sort og hvid"], answer: 0, why: "🟠🔵 Orange og blå prikker." },
  ],
});

add({
  id: "start-hjerne", unit: 0, title: "Mange hjerneceller kan mere! 🕸️", minutes: 5,
  cards: [
    `<say>Én hjernecelle kan kun tegne en <b>lige</b> streg. Men hvis Bobo får <b>mange</b> hjerneceller, kan han tegne <b>krumme</b> streger! 🌀</say>`,
    `<h2>Giv Bobo flere hjerneceller 🧠🧠🧠</h2>
<p>Skub på <b>Hjerneceller</b>. Vælg <b>Cirkler</b> eller <b>Spiral</b> 🌀. Tryk <b>Lær!</b></p>
<viz kid-hjerne/>`,
    mc("Hvad sker der, når Bobo får flere hjerneceller?", ["Han kan lære sværere ting 💪", "Han bliver tyk 🐷", "Han glemmer alt", "Han får hikke"], 0, "Ja! Flere hjerneceller = Bobo kan tegne krumme, svære mønstre."),
    `<tip style="font-size:1.1em">Det er også sådan, <b>store AI'er</b> virker: <b>millioner</b> af små hjerneceller, der hjælper hinanden! 🌍</tip>`,
  ],
  tasks: [],
  quiz: [
    { q: "Hvad kan Bobo med mange hjerneceller?", options: ["Tegne krumme streger 🌀", "Kun lige streger", "Flyve ✈️", "Intet"], answer: 0, why: "Flere hjerneceller = flere muligheder." },
    { q: "Hvad er en stor AI lavet af?", options: ["Mange, mange små hjerneceller 🧠", "Kun én stor knap 🔘", "Slik 🍬", "Sten 🪨"], answer: 0, why: "Millioner af små neuroner." },
  ],
});

add({
  id: "start-historier", unit: 0, title: "Bobo fortæller historier 📖", minutes: 5,
  cards: [
    `<say>Kender du <b>ChatGPT</b>? 💬 Det er også en robot, der gætter!<br>Den gætter bare <b>ét ord ad gangen</b>. 🤯</say>`,
    `<h2>Lav en historie! 📖</h2>
<p>Klik på et ord — eller tryk <b>Lad Bobo vælge</b>. Se hans gæt til højre.</p>
<viz robotord/>`,
    mc("Hvad gætter ChatGPT hele tiden?", ["Det næste ord 💬", "Din alder 🎂", "Vejret ☁️", "Lotto-tal 🎰"], 0, "Ja! Den gætter næste ord, og næste, og næste… og så er der en historie!"),
    `<say>Bobo har set <b>mange</b> sætninger, og ved, at efter «Katten» kommer ofte «sover». 🐱💤<br>Det er hele tricket!</say>`,
    `<tip style="font-size:1.1em">🎉 <b>Nu kan du forklare AI til alle!</b><br>1. AI lærer af <b>eksempler</b>.<br>2. Den <b>gætter</b> og ser på sin <b>fejl</b>.<br>3. Den bliver <b>lidt klogere</b> — igen og igen!</tip>`,
  ],
  tasks: [],
  quiz: [
    { q: "Hvordan skriver en sprog-robot en historie?", options: ["Ét ord ad gangen 💬", "Alle ord på én gang", "Den skriver ikke", "Den kopierer en bog"], answer: 0, why: "Gæt næste ord — igen og igen." },
    { q: "Hvad er det vigtigste, Bobo gør, når han lærer?", options: ["Gætter og bliver klogere af sine fejl 💪", "Sover", "Ser tv", "Spiser kage"], answer: 0, why: "Gæt → fejl → klogere. Hele kurset i tre ord!" },
  ],
});

add({
  id: "p0-bobo", unit: 0, kind: "project", title: "Træn Bobo til 100%!", minutes: 8,
  cards: [
    `<say>Nu er det <b>din tur</b>! 🥳<br>Du skal være Bobos træner og få ham til at gætte <b>næsten helt rigtigt</b>!</say>
<p style="font-size:1.1em">Du har lært: <b>billeder er tal</b>, <b>fejl</b>, <b>ned ad bakken</b>, <b>hjerneceller</b> og <b>ord-gæt</b>. Nu bruger du det hele!</p>`,
  ],
  tasks: [
    { title: "Få Bobo til 100% 🏆", manual: true, starter: "", prompt: `<p style="font-size:1.1em">1️⃣ Vælg <b>🌀 Spiral</b>.<br>2️⃣ Skub <b>🧠 Hjerneceller</b> op til mindst <b>12</b>.<br>3️⃣ Tryk <b>▶ Lær!</b> og vent, til Bobo gætter rigtigt på næsten 100%.<br>4️⃣ Tryk så <b>Færdig</b>! 🎉</p><viz kid-hjerne/>` },
    { title: "Fortæl det til en voksen 🗣️", manual: true, starter: "", prompt: `<p style="font-size:1.1em">Fortæl en voksen om Bobo:<br>🧠 <b>«AI lærer af eksempler — den gætter, ser på sin fejl, og bliver lidt klogere. Igen og igen!»</b><br>Tryk <b>Færdig</b>, når du har fortalt det. 🌟</p>` },
  ],
  quiz: [],
});
})();
