const EN=["Shebin","Qashtouta","Mashtohor","Tahanoub","NawyOld","NawyNew","Tanan","Alhazaniya","Khanka"],ADM={n:"المصنع"};
let U=null;
const norm=s=>String(s||"").trim().toLowerCase();
function applyUser(){
  $("#login").style.display=U?"none":"flex";$("#out").style.display=U?"":"none";
  if(U&&!U.admin){S.branch=U.branch;if(S.mode!=="b"&&S.mode!=="r")S.mode="b"}
  if(U&&U.admin&&S.mode==="b")S.mode="f";
  $("#branch").value=S.branch;
}
