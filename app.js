const q=s=>document.querySelector(s);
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
 location.href=btn.dataset.show==='0'?'evidence.html':'research.html';
});
q('#lang').addEventListener('click',()=>{
 try {localStorage.setItem('language',document.documentElement.lang)} catch {}
});
try {if(localStorage.getItem('language')==='de')q('#lang').click()} catch {}

