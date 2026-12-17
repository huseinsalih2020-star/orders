function chrome(){
  $("#modes").innerHTML=[["b","🏪 إدخال الفرع"],["f","🏭 تجميع المصنع"],["r","📌 الحجوزات"],["m","⚙️ الأصناف"],["p","📊 التقارير"]].filter(m=>!U||(U.admin?m[0]!=="b":(m[0]==="b"||m[0]==="r"))).map(m=>`<button class="tab ${S.mode===m[0]?"on":""}" data-m="${m[0]}">${m[1]}</button>`).join("");
  $("#depts").style.display=S.mode==="r"||S.mode==="p"?"none":"flex";
  $("#depts").innerHTML=D.map((d,i)=>`<button class="tab ${S.dept===i?"on":""}" data-d="${i}">${esc(d.n)}</button>`).join("");
  $("#branch").style.display=S.mode==="b"&&(!U||U.admin)?"":"none";
}
function render(keep){chrome();document.body.classList.toggle("wide",S.mode==="f");const v=$("#view");v.innerHTML=S.mode==="b"?vb():S.mode==="f"?vf():S.mode==="m"?vm():S.mode==="p"?vp():vr()}
