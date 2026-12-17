function vb(){
  loadHist();
  const k=S.dept,d=CAT[k],x=doc(k,S.branch),sh=k===0;
  const rows=d.map(it=>({it,h:hs(k,it.id),e:x.items[it.id]||["","",""]}));
  let n=0,tot=0;rows.forEach(r=>{const q=num(r.e[0]);if(q>0){n++;tot+=q}});
  rows.sort((a,b)=>b.h.c-a.h.c);
  const vis=S.only?rows.filter(r=>num(r.e[0])>0):rows;
  const row=r=>{const{it,h,e}=r,i=esc(it.id),z=e[2]||"";return `<div class="item"><span>${esc(it.n)}${sh&&!isPiece(k,it.n)?`<select data-i="${i}" data-f="s"><option value="">صنية (تلقائي)</option>${SZ.map(q=>`<option ${z===q?"selected":""}>${esc(q)}</option>`).join("")}${z&&!SZ.includes(z)?`<option selected>${esc(z)}</option>`:""}</select>`:(sh?`<small class="hs">بالقطعة</small>`:"")}${h.c?`<small class="hs">آخر: <button data-fill="${i}" data-v="${h.last}">${h.last}</button> · متوسط ${fmt(h.avg)}</small>`:""}<input class="nt" list="nl" placeholder="ملاحظة" data-i="${i}" data-f="n" value="${esc(e[1])}"></span><div class="qc"><button data-st="-1" data-i="${i}">−</button><input class="q" inputmode="decimal" placeholder="0" data-i="${i}" data-f="q" value="${esc(e[0])}"><button data-st="1" data-i="${i}">+</button></div></div>`};
  let body;
  if(vis.length<=12)body=vis.map(row).join("");
  else{
    const grp=new Map(),sm=[];
    vis.forEach(r=>{const w=r.it.g||r.it.n.split(" ")[0];if(!grp.has(w))grp.set(w,[]);grp.get(w).push(r)});
    const ents=[];grp.forEach((a,w)=>{if(a.length>1)ents.push([w,a]);else sm.push(...a)});
    if(sm.length)ents.push(["أخرى",sm]);
    body=ents.map(([w,a])=>{const key=k+"_"+w,od=a.filter(r=>num(r.e[0])>0).length,op=S.g[key]===undefined?od>0:S.g[key];return `<button class="gh" data-g="${esc(key)}"><span>${esc(w)}</span><span class="pill">${od}/${a.length}</span></button><div class="gb ${op?"":"c"}">${a.map(row).join("")}</div>`}).join("");
  }
  const tp=tpls();
  return `<div class="stat"><div><b>${n}</b>أصناف مطلوبة</div><div><b>${fmt(tot)}</b>إجمالي الكميات</div><div><b>${x.sent?"✓ وصل للمصنع":"لا طلب"}</b>الحالة</div></div>
  <div class="row" style="margin-bottom:8px"><input id="qs" placeholder="🔍 بحث عن صنف" style="flex:1;min-width:120px"><button class="tab ${S.only?"on":""}" id="only">المطلوبة فقط</button></div>
  <div class="card">${body||'<p class="mu">لا توجد أصناف مطلوبة بعد</p>'}</div>
  <datalist id="nl">${QN.map(q=>`<option value="${q}">`).join("")}</datalist>
  <div class="card"><b>القوالب</b> <span class="mu">(محفوظة على هذا الجهاز)</span><div class="row" style="margin:8px 0"><select id="tp"><option value="">اختر قالبًا…</option>${Object.keys(tp).map(q=>`<option>${esc(q)}</option>`).join("")}</select><button class="btn g" id="tpuse">استدعاء</button><button class="btn g" id="tpdel">حذف</button></div><div class="row"><input id="tn" placeholder="اسم القالب (مثال: طلب الخميس)" style="flex:1"><button class="btn g" id="tpsave">حفظ الطلب كقالب</button></div></div>
  <div class="row"><button class="btn g" id="cpy">📋 نسخ من أمس</button><button class="btn g" id="clr">تفريغ القسم</button></div><p class="mu">الطلب يصل للمصنع تلقائيًا أثناء الكتابة، ولا يحتاج إرسال.</p>`;
}
function vf(){
  const d=CAT[S.dept],szT={};
  const sent=BA.map(b=>{const x=O[oid(S.date,S.dept,b)];return x&&x.sent});
  let rows="",gt=0;
  d.forEach(it=>{const i=it.id;let t=0;const cells=BA.map(b=>{const x=O[oid(S.date,S.dept,b)],e=x&&x.items[i];if(!e)return "<td></td>";const q=num(e[0]);t+=q;if(e[2]&&q)szT[e[2]]=(szT[e[2]]||0)+q;const n=[e[2],e[1]].filter(Boolean).join(" · ");return `<td>${e[0]?esc(e[0]):""}${n?`<small>${esc(n)}</small>`:""}</td>`}).join("");if(t>0||BA.some(b=>{const x=O[oid(S.date,S.dept,b)];return x&&x.items[i]&&x.items[i][0]})){gt+=t;rows+=`<tr><td>${esc(it.n)}</td>${cells}<td class="t">${fmt(t)}</td></tr>`}});
  const done=sent.filter(Boolean).length;
  return `<div class="stat"><div><b>${done}/${BA.length}</b>فروع لديها طلب</div><div><b>${fmt(gt)}</b>إجمالي القسم</div></div>
  ${Object.keys(szT).length?`<div class="stat">${Object.entries(szT).map(([z,q])=>`<div><b>${fmt(q)}</b>صواني ${esc(z)}</div>`).join("")}</div>`:""}
  <div class="row" style="margin-bottom:8px">${BA.map((b,i)=>`<span class="pill ${sent[i]?"ok":"no"}">${esc(BR[b])} ${sent[i]?"✓":"لا طلب"}</span>`).join("")}</div>
  ${rows?`<div class="sc"><table><thead><tr><th>الصنف</th>${BA.map(b=>`<th>${esc(BR[b])}</th>`).join("")}<th>الإجمالي</th></tr></thead><tbody>${rows}</tbody></table></div>`:`<p class="mu">لا توجد طلبات لهذا القسم في هذا اليوم بعد.</p>`}
  <div class="row" style="margin-top:10px"><button class="btn" id="csv">📗 تصدير Excel للقسم</button><button class="btn g" id="csvall">📗 تصدير Excel لكل الأقسام</button></div>`;
}
function vr(){
  const list=Object.entries(R).filter(([,r])=>r.date===S.date&&!OFF.includes(r.branch)&&(!U||U.admin||r.branch===U.branch)).sort((a,b)=>(a[1].t||0)-(b[1].t||0));
  const st={new:"جديد",wip:"قيد التنفيذ",ready:"جاهز",done:"تم التسليم"};
  return `<div class="card"><b>حجز جديد</b><div class="rf" style="margin-top:8px"><select id="rb">${(U&&!U.admin?[U.branch]:BA).map(i=>`<option value="${i}" ${i==S.branch?"selected":""}>${esc(BR[i])}</option>`).join("")}</select><input id="rp" placeholder="المنتج (مثال: تورتة 30×30 بالصورة)"><input id="rm" inputmode="decimal" placeholder="السعر"><input id="rd" placeholder="التفاصيل / اسم العميل"></div><button class="btn" id="radd">إضافة الحجز</button></div>
  ${list.length?list.map(([id,r])=>`<div class="card"><div class="row"><b>${esc(r.product)}</b><span class="pill">${esc(BR[r.branch]||"")}</span><span class="pill ${r.status==="done"?"ok":""}">${st[r.status]||""}</span><span class="mu">${r.price?esc(r.price)+" ج":""}</span></div><div class="mu">${esc(r.details||"")}</div>${U&&!U.admin?"":`<div class="row" style="margin-top:6px"><select data-rs="${esc(id)}">${Object.entries(st).map(([k,v])=>`<option value="${k}" ${r.status===k?"selected":""}>${v}</option>`).join("")}</select><button class="btn g" data-rx="${esc(id)}">حذف</button></div>`}</div>`).join(""):`<p class="mu">لا توجد حجوزات في هذا اليوم.</p>`}`;
}
function saveCat(k){if(!db)return;db.doc("catalog/c"+k).set({items:JSON.parse(JSON.stringify(CAT[k]))}).catch(()=>toast("تعذّر حفظ الأصناف"))}
function saveSz(){if(!db)return;db.doc("meta/sizes").set({list:SZ}).catch(()=>toast("تعذّر حفظ المقاسات"))}
function busy(){const a=document.activeElement;return a&&(a.tagName==="INPUT"||a.tagName==="SELECT")}
const shift=(d,n)=>iso(new Date(new Date(d+"T12:00:00").getTime()+n*864e5));
let P=[],PD=7,unsubP=null;
function listenP(){if(!db)return;if(unsubP)unsubP();const fr=shift(S.date,-(PD-1));unsubP=db.collection("orders").where("date",">=",fr).where("date","<=",S.date).onSnapshot(s=>{P=s.docs.map(d=>d.data());if(S.mode==="p"&&!busy())render()})}
function vp(){
  if(!db)return `<p class="mu">التقارير تحتاج اتصالًا بقاعدة البيانات.</p>`;
  const dep={},br={},day={},it={};let tot=0;
  P.filter(o=>!OFF.includes(o.branch)).forEach(o=>Object.entries(o.items||{}).forEach(([id,e])=>{const q=num(e[0]);if(q<=0)return;tot+=q;dep[o.dept]=(dep[o.dept]||0)+q;br[o.branch]=(br[o.branch]||0)+q;day[o.date]=(day[o.date]||0)+q;const z=CAT[o.dept]&&CAT[o.dept].find(w=>w.id===id);if(z){const k=o.dept+"_"+id;it[k]=(it[k]||[z.n,0]);it[k][1]+=q}}));
  const bars=(a,lab)=>{const mx=Math.max(1,...a.map(x=>x[1]));return a.map(([k,v])=>`<div class="br"><span>${esc(lab(k))}</span><div><i style="width:${v/mx*100}%"></i></div><b>${fmt(v)}</b></div>`).join("")||'<p class="mu">لا توجد بيانات</p>'};
  const desc=m=>Object.entries(m).sort((a,b)=>b[1]-a[1]);
  const top=Object.values(it).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const days=Object.entries(day).sort((a,b)=>a[0]<b[0]?-1:1);
  const avg=days.length?tot/days.length:0;
  return `<div class="row" style="margin-bottom:8px"><span>الفترة المنتهية في ${esc(S.date)}:</span><select id="pr">${[7,14,30].map(n=>`<option value="${n}" ${PD===n?"selected":""}>آخر ${n} يوم</option>`).join("")}</select></div>
  <div class="stat"><div><b>${fmt(tot)}</b>إجمالي الكميات</div><div><b>${days.length}</b>أيام بها طلبات</div><div><b>${fmt(avg)}</b>متوسط اليوم</div></div>
  <div class="card"><b>الطلبات حسب اليوم</b>${bars(days,k=>k.slice(5))}</div>
  <div class="card"><b>حسب الفرع</b>${bars(desc(br),k=>BR[k])}</div>
  <div class="card"><b>حسب القسم</b>${bars(desc(dep),k=>D[k].n)}</div>
  <div class="card"><b>أكثر 10 أصناف طلبًا</b>${bars(top.map(x=>[x[0],x[1]]),k=>k)}</div>`;
}
function listenMeta(){
  db.collection("catalog").onSnapshot(s=>{s.docs.forEach(d=>{const k=+d.id.slice(1),x=d.data();if(CAT[k]&&Array.isArray(x.items))CAT[k]=x.items});if(!busy())render()});
  db.doc("meta/sizes").onSnapshot(s=>{if(s.exists){const x=s.data();if(Array.isArray(x.list))SZ=x.list}if(!busy())render()});
}
function vm(){
  const k=S.dept,L=CAT[k],sh=k===0;
  return `<div class="card"><b>أصناف ${esc(D[k].n)}</b> <span class="mu">(${L.length} صنف)</span>
  ${L.map((it,j)=>`<div class="item m"><input data-mn="${j}" value="${esc(it.n)}">${sh&&!isPiece(k,it.n)?`<select data-ms="${j}"><option value="">صنية (تلقائي)</option>${SZ.map(z=>`<option ${it.sz===z?"selected":""}>${esc(z)}</option>`).join("")}</select>`:"<span></span>"}<span class="row"><button class="btn g" data-up="${j}">↑</button><button class="btn g" data-dn="${j}">↓</button><button class="btn g" data-del="${j}">🗑</button></span></div>`).join("")}
  <div class="row" style="margin-top:10px"><input id="ni" placeholder="اسم صنف جديد" style="flex:1"><button class="btn" id="nadd">إضافة صنف</button></div></div>
  ${sh?`<div class="card"><b>مقاسات الصواني (الشرقي)</b><p class="mu">أنشئ المقاسات هنا، وبعدها اربط مقاسًا افتراضيًا بكل صنف أو اختره عند إدخال الطلب.</p>
  <div class="row" style="margin-bottom:8px">${SZ.map((z,j)=>`<span class="pill">${esc(z)} <button class="btn g" data-zdel="${j}" style="padding:0 8px;margin-inline-start:4px">×</button></span>`).join("")||"<span class='mu'>لا توجد مقاسات</span>"}</div>
  <div class="row"><input id="nz" placeholder="مقاس جديد مثل 40×60" style="flex:1"><button class="btn" id="zadd">إضافة مقاس</button></div></div>`:""}
  <div class="card"><b>سجل الأخطاء</b><p class="mu">آخر الأخطاء التي حدثت عند المستخدمين (تُمسح تلقائيًا بعد 30 يوم).</p><button class="btn g" id="elog">عرض آخر الأخطاء</button><div id="elogv" class="mu" style="margin-top:8px"></div></div>
  <div class="card"><b>نسخة احتياطية</b><p class="mu">تنزيل كل البيانات (الأصناف والطلبات والحجوزات) في ملف JSON. الخطة المجانية بدون نسخ تلقائي، فاحتفظ بنسخة بشكل دوري.</p><button class="btn g" id="bk">⬇️ تنزيل نسخة احتياطية</button></div>
  <p class="mu">التعديلات تُحفظ تلقائيًا وتظهر لكل الفروع. الحذف يخفي الصنف من القوائم دون مسح الطلبات القديمة.</p>`;
}
