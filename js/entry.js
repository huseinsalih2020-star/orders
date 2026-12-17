S.g={};S.only=false;
function nq(v){let t=String(v).replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[۰-۹]/g,c=>"۰۱۲۳۴۵۶۷۸۹".indexOf(c)).replace(/[٫,،]/g,".").replace(/[^\d.]/g,"");const p=t.indexOf(".");if(p>=0)t=t.slice(0,p+1)+t.slice(p+1).replace(/\./g,"");return t}
const QN=["فورمة","سرفيس","بدون سكر","تغليف هدايا","مقاس خاص","عاجل","للحجز"];
let HIST={},hk="",LQ=null,lp;
function loadHist(){
  if(!db)return;const k=S.date+"_"+S.branch;if(hk===k)return;hk=k;
  db.collection("orders").where("date",">=",shift(S.date,-28)).where("date","<=",shift(S.date,-1)).get().then(r=>{HIST={};r.docs.map(d=>d.data()).filter(o=>o.branch===S.branch).forEach(o=>{(HIST[o.dept]||(HIST[o.dept]=[])).push(o)});Object.values(HIST).forEach(a=>a.sort((p,q)=>p.date<q.date?1:-1));if(S.mode==="b"&&!busy())render()}).catch(()=>{hk=""});
}
function hs(k,id){let last=null,sum=0,c=0;(HIST[k]||[]).forEach(o=>{const e=o.items&&o.items[id],q=e?num(e[0]):0;if(q>0){if(last===null)last=q;sum+=q;c++}});return{last,avg:c?sum/c:0,c}}
function odd(i,q){const h=hs(S.dept,i);return h.c>=2&&q>h.avg*2.5&&q>=h.avg+5}
const tk=()=>"tpl_"+S.branch+"_"+S.dept;
function tpls(){try{return JSON.parse(localStorage.getItem(tk())||"{}")}catch(e){return{}}}
function tpPut(t){try{localStorage.setItem(tk(),JSON.stringify(t));return true}catch(e){toast("تعذّر الحفظ على الجهاز");return false}}
function tpSave(){const n=$("#tn").value.trim();if(!n){toast("اكتب اسم القالب");return}const t=tpls();t[n]=JSON.parse(JSON.stringify(doc(S.dept,S.branch).items));if(tpPut(t)){toast("تم حفظ القالب");render()}}
function tpUse(){const n=$("#tp").value,t=tpls();if(!n||!t[n]){toast("اختر قالبًا");return}const x=doc(S.dept,S.branch);x.items=JSON.parse(JSON.stringify(t[n]));x.sent=false;save(S.dept,S.branch);render();toast("تم تحميل القالب")}
function tpDel(){const n=$("#tp").value,t=tpls();if(!n)return;delete t[n];tpPut(t);render()}
function toggleG(t){const b=t.nextElementSibling;b.classList.toggle("c");S.g[t.dataset.g]=!b.classList.contains("c")}
function qin(i){return document.querySelector('.q[data-i="'+i+'"]')}
function fill(t){const p=qin(t.dataset.fill);if(p){p.value=t.dataset.v;p.dispatchEvent(new Event("input",{bubbles:true}))}}
function stepIt(b){const p=qin(b.dataset.i);if(!p)return;const v=Math.max(0,num(p.value)+ +b.dataset.st);p.value=v?String(fmt(v)):"";p.dispatchEvent(new Event("input",{bubbles:true}))}
function chip(t){if(!LQ)return;LQ.value=t.dataset.chip==="x"?"":t.dataset.chip;LQ.dispatchEvent(new Event("input",{bubbles:true}));LQ.focus()}
document.addEventListener("pointerdown",e=>{const b=e.target.closest("[data-st]");if(!b)return;e.preventDefault();stepIt(b);lp=setTimeout(()=>{lp=setInterval(()=>stepIt(b),110)},450)});
["pointerup","pointercancel"].forEach(v=>document.addEventListener(v,()=>{clearTimeout(lp);clearInterval(lp)}));
document.addEventListener("focusin",e=>{if(e.target.classList&&e.target.classList.contains("q")){LQ=e.target;$("#chips").style.display="flex"}});
document.addEventListener("focusout",()=>setTimeout(()=>{const a=document.activeElement;if(!a||!a.classList||!a.classList.contains("q"))$("#chips").style.display="none"},200));
$("#chips").addEventListener("mousedown",e=>e.preventDefault());
document.addEventListener("change",e=>{const el=e.target;if(el.dataset&&el.dataset.f==="q"&&odd(el.dataset.i,num(el.value)))toast("⚠ الكمية أكبر من المعتاد (المتوسط "+fmt(hs(S.dept,el.dataset.i).avg)+")")});
