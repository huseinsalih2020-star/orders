const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const iso=d=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return z.toISOString().slice(0,10)};
const S={mode:"b",date:iso(new Date()),branch:0,dept:0},O={},R={};
let db=null,timers={},unsubO=null,unsubR=null,inpT;
try{const b=localStorage.getItem("br");if(b!==null)S.branch=+b||0}catch(e){}
const toast=m=>{const t=$("#toast");t.textContent=m;t.style.display="block";clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display="none",1800)};
const isPiece=(k,n)=>k===0&&/كوب|علبة/.test(n);
const oid=(d,k,b)=>`${d}_${k}_${b}`;
const num=v=>{const n=parseFloat(String(v??"").replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c)));return isNaN(n)?0:n};
const fmt=n=>Math.round(n*100)/100;
function doc(k,b){const i=oid(S.date,k,b);return O[i]||(O[i]={date:S.date,dept:k,branch:b,items:{},sent:false})}
