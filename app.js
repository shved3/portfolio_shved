const entries=[
null,
null,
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
 const i=btn.dataset.show;if(i==='0'){location.href='evidence.html';return}if(i==='1'){location.href='research.html';return}const [label,...parts]=entries[i][de];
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

