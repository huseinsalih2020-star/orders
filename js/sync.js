const PEND=new Map();
const BASE={};
function mergeOrd(base,mine,theirs){
  const out={...(theirs.items||{})};let conf=0;
  new Set([...Object.keys(mine.items||{}),...Object.keys(base.items||{})]).forEach(id=>{
    const b=JSON.stringify((base.items||{})[id]||null),m=JSON.stringify((mine.items||{})[id]||null);
    if(m===b)return;
    const t=JSON.stringify((theirs.items||{})[id]||null);if(t!==b&&t!==m)conf++;
    if((mine.items||{})[id])out[id]=mine.items[id];else delete out[id]});
  return{items:out,conf}}
async function flush(i,n=0){clearTimeout(timers[i]);if(!PEND.has(i))return;if(!O[i]){PEND.delete(i);return}PEND.delete(i);
  if(!db){$("#conn").textContent="محلي فقط";return}
  const mine=O[i],b=BASE[i]||{exists:false,rev:null,items:{},sent:false},path="orders/"+i;
  const payload={...JSON.parse(JSON.stringify(mine)),rev:(b.rev||0)+1};
  try{
    if(await db.doc(path).save(payload,b)){
      BASE[i]={exists:true,rev:payload.rev,items:JSON.parse(JSON.stringify(mine.items||{})),sent:!!mine.sent};mine.rev=payload.rev;
      $("#conn").textContent="✓ وصل للمصنع";$("#conn").className="pill ok";return}
    if(n>=3){PEND.set(i,1);$("#conn").textContent="تعارض متكرر، أعد المحاولة";$("#conn").className="pill no";return}
    const th=(await db.doc(path).get())||{items:{},sent:false,rev:null},mg=mergeOrd(b,mine,th);
    O[i]={...mine,items:mg.items,sent:Object.keys(mg.items).length>0};
    BASE[i]={exists:true,rev:th.rev==null?null:th.rev,items:JSON.parse(JSON.stringify(th.items||{})),sent:!!th.sent};
    toast(mg.conf?"⚠ عدّل جهاز آخر نفس الطلب، تعارض في "+mg.conf+" صنف (احتُفظ بتعديلك)":"تم دمج تعديل من جهاز آخر");
    PEND.set(i,1);if(busy())patch();else render();
    await flush(i,n+1);
  }catch(e){logErr(e,"save");PEND.set(i,1);$("#conn").textContent="تعذّر الحفظ، سنعيد المحاولة";$("#conn").className="pill no";timers[i]=setTimeout(()=>flush(i),5000)}}
async function backup(){try{const rows=await fetchAll(()=>SB.from("docs").select("path,coll,data,updated_at"));await DL.save({filename:"backup_"+iso(new Date())+".json",data:JSON.stringify({exported:new Date().toISOString(),rows},null,1)});toast("تم تنزيل النسخة ("+rows.length+" مستند)")}catch(e){logErr(e,"backup");toast("تعذّر إنشاء النسخة")}}
function save(k,b){const i=oid(S.date,k,b);const x=O[i];if(x){x.sent=Object.keys(x.items||{}).length>0;x.at=Date.now()}PEND.set(i,1);clearTimeout(timers[i]);timers[i]=setTimeout(()=>flush(i),1200);$("#conn").textContent="… جارٍ الحفظ";$("#conn").className="pill"}
function flushAll(){[...PEND.keys()].forEach(flush)}
document.addEventListener("focusout",flushAll);document.addEventListener("visibilitychange",()=>{if(document.hidden)flushAll()});window.addEventListener("pagehide",flushAll);
function listen(){
  if(!db)return;
  if(unsubO)unsubO();
  Object.keys(O).forEach(k=>delete O[k]);Object.keys(BASE).forEach(k=>delete BASE[k]);
  unsubO=db.collection("orders").where("date","==",S.date).onSnapshot(s=>{
    s.docs.forEach(d=>{const x=d.data(),cur=O[d.id];if(!cur||(!PEND.has(d.id)&&!timers["x"+d.id])){O[d.id]=JSON.parse(JSON.stringify(x));BASE[d.id]={exists:true,rev:x.rev==null?null:x.rev,items:JSON.parse(JSON.stringify(x.items||{})),sent:!!x.sent}}});
    $("#conn").textContent="● متصل";$("#conn").className="pill ok";
    if(!document.activeElement||document.activeElement.tagName!=="INPUT")render(true);else patch();
  },e=>{logErr(e,"listen");$("#conn").textContent="غير متصل: "+((e&&(e.message||e.code))||"");$("#conn").className="pill no"});
  if(unsubR)unsubR();unsubR=db.collection("res").where("date","==",S.date).onSnapshot(s=>{Object.keys(R).forEach(k=>delete R[k]);s.docs.forEach(d=>R[d.id]=d.data());if(S.mode==="r"&&!(document.activeElement&&document.activeElement.tagName==="INPUT"))render(true)});
}
function patch(){document.querySelectorAll("[data-i]").forEach(el=>{if(el===document.activeElement)return;const d=doc(S.dept,S.branch).items[el.dataset.i];const v=(d&&d[{q:0,n:1,s:2}[el.dataset.f]])||"";if(el.value!==v)el.value=v})}
