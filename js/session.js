async function tryLogin(){
  const n=$("#lu").value,b=BR.indexOf(n),slug=n===ADM.n?"factory":(b>=0?EN[b].toLowerCase():"");
  const{error}=await SB.auth.signInWithPassword({email:slug+"@"+DOM,password:$("#lp").value.trim()});
  if(error){$("#le").textContent="اسم المستخدم أو كلمة السر غير صحيحة";return}
  $("#lp").value="";$("#le").textContent="";enter(slug);
}
function enter(slug){
  const b=EN.findIndex(e=>e.toLowerCase()===slug);
  U=slug==="factory"?{admin:true,n:ADM.n}:(b>=0&&!OFF.includes(b)?{branch:b,n:BR[b]}:null);
  if(!U){SB.auth.signOut();return}
  applyUser();if(!db)startDb();render();flushLog();
}
function setTh(t){document.documentElement.dataset.theme=t;try{localStorage.setItem("theme",t)}catch(e){}$("#th").textContent=t==="dark"?"☀️":"🌙"}
function toggleTheme(){setTh(document.documentElement.dataset.theme==="dark"?"light":"dark")}
async function logout(){await SB.auth.signOut();location.reload()}
