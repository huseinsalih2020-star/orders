document.addEventListener("click",async e=>{
  const t=e.target.closest("button,[data-rx]");if(!t)return;
  if(t.dataset.m){S.mode=t.dataset.m;if(S.mode==="p")listenP();render()}
  else if(t.dataset.d){S.dept=+t.dataset.d;render()}
  else if(t.dataset.g!==undefined)toggleG(t);else if(t.id==="only"){S.only=!S.only;render()}
  else if(t.dataset.fill!==undefined)fill(t);else if(t.dataset.chip!==undefined)chip(t);
  else if(t.id==="tpsave")tpSave();else if(t.id==="tpuse")tpUse();else if(t.id==="tpdel")tpDel();
  else if(t.id==="elog")showLog();
  else if(t.id==="bk")backup();
  else if(t.id==="th")toggleTheme();
  else if(t.id==="lg")tryLogin();
  else if(t.id==="out")logout();
  else if(t.id==="cpy"){if(!db){toast("النسخ يحتاج اتصالًا");return}const x=doc(S.dept,S.branch);if(Object.keys(x.items).length&&!t.dataset.c){t.dataset.c=1;t.textContent="سيُستبدل الحالي، اضغط للتأكيد";return}const k=S.dept,b=S.branch,pd=shift(S.date,-1);let u;u=db.collection("orders").where("date","==",pd).onSnapshot(s=>{setTimeout(()=>u&&u());const o=s.docs.map(d=>d.data()).find(z=>z.dept===k&&z.branch===b);if(!o||!Object.keys(o.items||{}).length){toast("لا يوجد طلب أمس لهذا القسم");return}const y=doc(k,b);y.items=JSON.parse(JSON.stringify(o.items));y.sent=false;save(k,b);render();toast("تم نسخ طلب أمس، راجع الكميات")})}
  else if(t.id==="clr"){if(t.dataset.c){const x=doc(S.dept,S.branch);x.items={};x.sent=false;save(S.dept,S.branch);render()}else{t.dataset.c=1;t.textContent="اضغط مرة أخرى للتأكيد"}}
  else if(t.dataset.up!==undefined||t.dataset.dn!==undefined){const L=CAT[S.dept],up=t.dataset.up!==undefined,j=+(up?t.dataset.up:t.dataset.dn),n=up?j-1:j+1;if(n>=0&&n<L.length){[L[j],L[n]]=[L[n],L[j]];saveCat(S.dept);render()}}
  else if(t.dataset.del!==undefined){if(t.dataset.c){CAT[S.dept].splice(+t.dataset.del,1);saveCat(S.dept);render()}else{t.dataset.c=1;t.textContent="تأكيد؟"}}
  else if(t.id==="nadd"){const v=$("#ni").value.trim();if(!v){toast("اكتب اسم الصنف");return}CAT[S.dept].push({id:"n"+Date.now(),n:v});saveCat(S.dept);render();toast("تمت الإضافة")}
  else if(t.id==="zadd"){const v=$("#nz").value.trim().replace(/[*xX]/g,"×");if(!v||SZ.includes(v)){toast("اكتب مقاسًا جديدًا");return}SZ.push(v);saveSz();render();toast("تمت إضافة المقاس")}
  else if(t.dataset.zdel!==undefined){SZ.splice(+t.dataset.zdel,1);saveSz();render()}
  else if(t.id==="csv")dl([S.dept],D[S.dept].n);
  else if(t.id==="csvall")dl(D.map((_,i)=>i),"كل_الأقسام",true);
  else if(t.id==="radd"){const p=$("#rp").value.trim();if(!p){toast("اكتب اسم المنتج");return}const r={date:S.date,branch:+$("#rb").value,product:p,price:$("#rm").value.trim(),details:$("#rd").value.trim(),status:"new",t:Date.now()},id="r"+r.t;R[id]=r;render();if(db)try{await db.doc("res/"+id).set(r)}catch(x){toast("تعذّر الحفظ")}}
  else if(t.dataset.rx){const id=t.dataset.rx;delete R[id];render();if(db)try{await db.doc("res/"+id).delete()}catch(x){}}
});
document.addEventListener("change",async e=>{
  const el=e.target,s=el.dataset.rs;
  if(s){R[s].status=el.value;render();if(db)try{await db.doc("res/"+s).set(R[s])}catch(x){}}
  else if(el.id==="pr"){PD=+el.value;listenP();render()}
  else if(el.dataset.mn!==undefined){const it=CAT[S.dept][+el.dataset.mn],v=el.value.trim();if(v)it.n=v;else el.value=it.n;saveCat(S.dept)}
  else if(el.dataset.ms!==undefined){const it=CAT[S.dept][+el.dataset.ms];if(el.value)it.sz=el.value;else delete it.sz;saveCat(S.dept)}
});
document.addEventListener("input",e=>{
  const el=e.target,i=el.dataset.i;
  if(el.id==="qs"){const v=el.value.trim();const cd=document.querySelector("#view .card");if(cd)cd.classList.toggle("sq",!!v);document.querySelectorAll(".card .item").forEach(r=>{const n=r.firstElementChild&&r.firstElementChild.childNodes[0];r.style.display=!v||(n&&n.textContent.includes(v))?"":"none"});return}
  if(i===undefined)return;
  const x=doc(S.dept,S.branch),c=x.items[i]||(x.items[i]=["","",""]),f=el.dataset.f;if(f==="q"){const raw=el.value,v=nq(raw);if(v!==raw){el.value=v;if(/[^\d٠-٩۰-۹.,٫،\s]/.test(raw))toast("الكمية أرقام فقط، اكتب المقاس أو التفاصيل في خانة الملاحظة")}}c[f==="q"?0:f==="n"?1:2]=el.value;
  if(f==="q"&&el.value&&!c[2]&&S.dept===0){const it=CAT[0].find(z=>z.id===i);if(it&&it.sz&&!isPiece(0,it.n)){c[2]=it.sz;const sl=el.closest(".item").querySelector("select");if(sl)sl.value=it.sz}}
  if(!c[0]&&!c[1]&&!c[2])delete x.items[i];
  const k=oid(S.date,S.dept,S.branch);timers["x"+k]=1;clearTimeout(inpT);inpT=setTimeout(()=>delete timers["x"+k],2500);
  save(S.dept,S.branch);
});
