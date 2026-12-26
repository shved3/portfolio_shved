const entries=[
[['ING Challenge · Team prototype','How can an auditor spot a missing second approval? Our test case required two approvals for loans of €250,000 or more.','One AI model extracted information from loan files. Code checked the approval rule and a second model reviewed the analysis.','We compared the prototype with manual review on ten test files. This small trial does not establish accuracy on real bank records.'],['ING Challenge · Teamprojekt','Wie lässt sich eine fehlende Zweitfreigabe erkennen? Im Testfall waren ab 250.000 € zwei Freigaben erforderlich.','Ein KI-Modell extrahierte Angaben aus den Akten. Code prüfte die Freigaberegel und ein zweites Modell kontrollierte die Analyse.','Wir verglichen den Prototyp anhand von zehn Testakten mit einer manuellen Prüfung. Daraus lässt sich keine Trefferquote für echte Bankakten ableiten.']],
[['Trading journal · Feb–Sep 2026','I kept a journal of trades taken under a defined set of rules. One question I want to test is whether moving the stop to break-even after a reversal on the five-minute chart improved the outcome.','I will compare the same entries under both exit rules, including transaction costs. Historical backtests and the new journal starting in January 2027 will be reported separately.','The cover chart is illustrative. No account returns are shown.'],['Handelsjournal · Feb.–Sept. 2026','Ich dokumentierte Trades nach festen Regeln. Eine Frage ist, ob sich das Ergebnis verbessert hätte, wenn ich bei einem Strukturbruch im Fünfminutenchart den Stopp auf den Einstiegskurs verschoben hätte.','Ich möchte dieselben Einstiege mit beiden Ausstiegsregeln inklusive Handelskosten vergleichen. Backtests und das neue Journal ab Januar 2027 werte ich getrennt aus.','Die Vorschau zeigt Beispieldaten, keine Kontorendite.']],
[['Research in progress','Does extreme positioning in British pound futures precede a change in GBP/USD?','I plan to compare net positions of leveraged funds relative to open interest with exchange rate changes over the following one, two and four weeks. Each observation starts after the report becomes public.','The chart shows sample data. Findings are pending.'],['Laufende Untersuchung','Folgt auf extreme Positionen in Pfund-Futures eine Kursänderung bei GBP/USD?','Ich möchte die Nettopositionen von Leveraged Funds im Verhältnis zum Open Interest mit Kursänderungen über eine, zwei und vier Wochen vergleichen. Jede Messung beginnt erst nach Veröffentlichung des Berichts.','Das Diagramm zeigt Beispieldaten. Ergebnisse stehen noch aus.']]];
const q=s=>document.querySelector(s), modal=q('dialog');
let de=0;
q('#lang').onclick=()=>{
 de=1-de;
 document.documentElement.lang=de?'de':'en';
 q('#lang').textContent=de?'EN':'DE';
 document.querySelectorAll('[data-de]').forEach(el=>{
 el.dataset.en??=el.textContent;
 el.textContent=de?el.dataset.de:el.dataset.en;
 });
};
document.querySelectorAll('[data-show]').forEach(btn=>btn.onclick=()=>{
 const i=btn.dataset.show,[label,...parts]=entries[i][de];
 q('dialog small').textContent=label;
 q('dialog h2').textContent=document.querySelectorAll('.grid b')[i].textContent;
 q('article').replaceChildren(...parts.map(text=>Object.assign(document.createElement('p'),{textContent:text})));
 if(i==='2')q('article').append(Object.assign(document.createElement('a'),{href:'https://publicreporting.cftc.gov/stories/s/TFF-Futures-Only/98ig-3k9y/',textContent:'CFTC · Traders in Financial Futures ↗'}));
 modal.showModal();
});
q('#close').onclick=()=>modal.close();
modal.addEventListener('click', event => {
 const box=modal.getBoundingClientRect();
 if(event.target===modal && (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom)) modal.close();
});
q('#lang').addEventListener('click',()=>{
 q('#close').setAttribute('aria-label',de?'Schließen':'Close');
 try {localStorage.setItem('language',document.documentElement.lang)} catch {}
});
try {if(localStorage.getItem('language')==='de')q('#lang').click()} catch {}
